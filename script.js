// Анимации: интро первого экрана, проявление блоков при скролле и «рукописная» цитата.
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Побуквенная прокрутка строк Founder, / Principal, / … ---------- */
  // Каждая буква — inline-block, который выезжает снизу из-под маски строки.
  const splitRoll = (line) => {
    let i = 0;
    const split = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const ch of child.textContent) {
            const span = document.createElement('span');
            span.className = 'roll-char';
            span.textContent = ch;
            span.style.setProperty('--i', i++);
            span.setAttribute('aria-hidden', 'true');
            frag.appendChild(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          split(child); // <em>Curator</em> сохраняет свой шрифт
        }
      }
    };
    split(line);
  };
  document.querySelectorAll('[data-roll]').forEach(splitRoll);

  /* ---------- Заголовки по буквам: слово — маска, буквы выезжают снизу ---------- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.ELEMENT_NODE) { walk(child); continue; }
        if (child.nodeType !== Node.TEXT_NODE) continue;
        const frag = document.createDocumentFragment();
        // Пробелы остаются текстом, чтобы строки переносились как раньше; неразрывный пробел — внутри слова.
        for (const part of child.textContent.split(/( +)/)) {
          if (!part) continue;
          if (/^ +$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
          const word = document.createElement('span');
          word.className = 'split-word';
          for (const ch of part) {
            const c = document.createElement('span');
            c.className = 'split-char';
            c.textContent = ch;
            c.style.setProperty('--i', i++);
            word.appendChild(c);
          }
          frag.appendChild(word);
        }
        child.replaceWith(frag);
      }
    };
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
  };
  document.querySelectorAll('[data-split]').forEach(splitWords);

  // Смена языка: i18n.js заменил текст строк — режем на буквы заново и прокручиваем ещё раз.
  window.addEventListener('site:lang', () => {
    document.querySelectorAll('[data-split]').forEach((el) => { el.removeAttribute('aria-label'); splitWords(el); });
    const lines = document.querySelectorAll('[data-roll]');
    lines.forEach((line) => {
      splitRoll(line);
      if (!reduceMotion) line.classList.add('is-replay');
    });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      lines.forEach((line) => line.classList.remove('is-replay'));
    }));
  });

  /* ---------- Интро первого экрана после загрузки фото ---------- */
  const heroImg = document.querySelector('.hero__media img');
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    // Двойной rAF: сначала браузер отрисует начальное (скрытое) состояние, потом запускаем переходы.
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));
  };
  if (!heroImg || heroImg.complete) start();
  else {
    heroImg.addEventListener('load', start, { once: true });
    heroImg.addEventListener('error', start, { once: true });
    setTimeout(start, 1200); // не ждём медленную сеть дольше
  }

  /* ---------- Цитата пишется от руки ---------- */
  // Контур надписи (текст в кривых из Figma) делится на подконтуры и на две строки.
  // По каждой строке слева направо идёт «перо»: обводка рисует контур буквы,
  // а заливка открывается маской следом за ним.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let uid = 0;

  function prepareWriting(svg) {
    const source = svg.querySelector('path');
    const subpaths = source.getAttribute('d').match(/M[^M]*/g) || [];
    const vb = svg.viewBox.baseVal;

    const measured = subpaths.map((d) => {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
      const b = p.getBBox();
      p.remove();
      return { d, x: b.x, y: b.y, w: b.width, h: b.height, cy: b.y + b.height / 2 };
    });

    // Две строки: «Цитата» и «от Вероники» — делим по центру высоты.
    const mid = vb.height / 2;
    const lines = [measured.filter((s) => s.cy < mid), measured.filter((s) => s.cy >= mid)]
      .filter((l) => l.length)
      .map((parts) => {
        parts.sort((a, b) => a.x - b.x);
        const minX = Math.min(...parts.map((s) => s.x));
        const maxX = Math.max(...parts.map((s) => s.x + s.w));
        return { parts, minX, maxX, width: maxX - minX };
      });

    source.remove();
    const defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);

    const plan = lines.map((line) => {
      const id = `quote-clip-${++uid}`;
      const clip = document.createElementNS(SVG_NS, 'clipPath');
      clip.id = id;
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', line.minX - 2);
      rect.setAttribute('y', vb.y - 10);
      rect.setAttribute('width', 0);
      rect.setAttribute('height', vb.height + 20);
      clip.appendChild(rect);
      defs.appendChild(clip);

      const fill = document.createElementNS(SVG_NS, 'path');
      fill.setAttribute('d', line.parts.map((s) => s.d).join(''));
      fill.setAttribute('clip-path', `url(#${id})`);
      svg.appendChild(fill);

      const strokes = line.parts.map((s) => {
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', s.d);
        p.style.fill = 'none'; // инлайн: иначе CSS «.quote__svg path» зальёт контур
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '0.7');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(p);
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        return { el: p, len, part: s };
      });

      return { line, rect, strokes };
    });

    svg.classList.add('is-ready');
    return plan;
  }

  // Ширина маски заливки по кадрам (надёжнее CSS-трансформаций внутри clipPath в Safari).
  const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  function tweenWidth(rect, to, duration, delay) {
    const t0 = performance.now() + delay;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / duration));
      rect.setAttribute('width', (to * easeInOut(k)).toFixed(2));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function write(svg) {
    if (svg.dataset.written) return;
    svg.dataset.written = '1';
    if (reduceMotion || !svg.animate) {
      svg.classList.add('is-ready');
      return;
    }
    const plan = prepareWriting(svg);
    const speed = 0.36; // px контура в мс — темп «пера»
    let t = 60;
    for (const { line, rect, strokes } of plan) {
      const duration = Math.max(260, line.width / speed);
      tweenWidth(rect, line.width + 4, duration, t + 60);
      for (const s of strokes) {
        const at = t + duration * ((s.part.x - line.minX) / line.width);
        const d = Math.max(180, duration * (s.part.w / line.width) + 120);
        s.el.animate([{ strokeDashoffset: s.len }, { strokeDashoffset: 0 }], {
          duration: d, delay: at, easing: 'ease-out', fill: 'both',
        });
        // Обводка нужна только в моменте письма — потом остаётся чистая заливка.
        s.el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 300, delay: at + d + 80, fill: 'forwards',
        });
      }
      t += duration + 60;
    }
  }

  /* ---------- Проявление при скролле ---------- */
  // Набегание цифр: от 0 до data-count.
  const countUp = (el) => {
    const to = Number(el.dataset.count);
    const pad = String(to).length < 2 ? 2 : String(to).length;
    const fmt = (n) => String(n).padStart(pad, '0');
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
    const dur = 1600;
    const ease = (x) => 1 - (1 - x) ** 4;
    el.textContent = fmt(0);
    setTimeout(() => {
      const t0 = performance.now();
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = fmt(Math.round(to * ease(k)));
        if (k < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }, delay);
  };
  if (!reduceMotion) document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = '00'; });

  const reveal = (el) => {
    el.classList.add('is-visible');
    if (el.dataset.count) countUp(el);
    if (el.dataset.reveal === 'quote') {
      const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
      setTimeout(() => el.querySelectorAll('[data-write]').forEach(write), delay);
    }
  };

  const targets = document.querySelectorAll('[data-reveal]:not([data-reveal-manual])');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(reveal);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target);
      io.unobserve(entry.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el) => io.observe(el));
})();

/* ---------- Меню-шторка ---------- */
(() => {
  const menu = document.getElementById('site-menu');
  const openBtn = document.querySelector('.menu-btn');
  if (!menu || !openBtn) return;
  const closeBtn = menu.querySelector('.menu__close');
  const root = document.documentElement;
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    menu.hidden = false;
    // Сначала отрисовать закрытое состояние, потом опустить шторку.
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    root.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    setTimeout(() => closeBtn.focus({ preventScroll: true }), 50);
  }

  function close({ restoreFocus = true } = {}) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    root.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
    const done = () => { if (!menu.classList.contains('is-open')) menu.hidden = true; };
    menu.addEventListener('transitionend', function onEnd(e) {
      if (e.target !== menu || e.propertyName !== 'clip-path') return;
      menu.removeEventListener('transitionend', onEnd);
      done();
    });
    setTimeout(done, 1000); // на случай, если переход не случится (reduced motion)
    if (restoreFocus && lastFocus) lastFocus.focus({ preventScroll: true });
  }

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', () => close());
  // Клик по пункту — закрыть шторку и перейти к разделу.
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) close({ restoreFocus: false });
  });

  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // Фокус не выходит за пределы меню.
    const f = [...menu.querySelectorAll('a[href], button:not([disabled])')];
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();

/* Параллакс фото на первом экране: при скролле фото уезжает медленнее страницы.
   Только transform и только пока первый экран виден — без пересчёта раскладки. */
(() => {
  const hero = document.querySelector('.hero');
  const img = hero && hero.querySelector('.hero__media img');
  if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.CSS && CSS.supports('animation-timeline: scroll()')) return; // параллакс делает CSS
  let raf = 0;
  let lastY = -1;
  function frame() {
    raf = 0;
    const y = window.scrollY;
    const h = hero.offsetHeight;
    const z = hero.getBoundingClientRect().height / h || 1;
    const shift = Math.min(y / z, h) * 0.3; // px макета
    const v = Math.round(shift * 10) / 10;
    if (v === lastY) return;
    lastY = v;
    img.style.transform = v ? `translate3d(0, ${v}px, 0)` : '';
  }
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  frame();
})();

/* ---------- Выпадающий список в стиле сайта ----------
   Улучшает обычный <select data-select>: сам select остаётся (скрыт) и хранит значение для формы,
   поверх — кнопка и список. Клавиатура: стрелки, Enter/Space, Esc, Home/End, поиск по первой букве. */
(() => {
  let uid = 0;
  document.querySelectorAll('select[data-select]').forEach((sel) => {
    const id = `sel-${++uid}`;
    const wrap = document.createElement('div');
    wrap.className = 'select';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'select__btn field__input';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', `${id}-list`);
    const lbl = sel.getAttribute('aria-labelledby');
    const val = document.createElement('span');
    val.className = 'select__value';
    val.id = `${id}-val`;
    if (lbl) btn.setAttribute('aria-labelledby', `${lbl} ${val.id}`);
    btn.append(val);
    btn.insertAdjacentHTML('beforeend', '<svg class="select__chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');

    const list = document.createElement('ul');
    list.className = 'select__list';
    list.id = `${id}-list`;
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    if (lbl) list.setAttribute('aria-labelledby', lbl);
    wrap.append(btn, list);
    sel._trigger = btn;

    let active = -1;
    const real = () => [...sel.options].filter((o) => !(o.index === 0 && o.value === ''));

    function render() {
      list.textContent = '';
      real().forEach((o) => {
        const li = document.createElement('li');
        li.className = 'select__opt';
        li.id = `${id}-o${o.index}`;
        li.setAttribute('role', 'option');
        li.dataset.index = o.index;
        li.textContent = o.text;
        li.setAttribute('aria-selected', String(o.index === sel.selectedIndex));
        list.append(li);
      });
      const cur = sel.options[sel.selectedIndex];
      val.textContent = cur ? cur.text : '';
      wrap.classList.toggle('is-empty', !sel.value);
    }
    const items = () => [...list.children];
    function highlight(i) {
      const it = items();
      if (!it.length) return;
      active = Math.max(0, Math.min(it.length - 1, i));
      it.forEach((li, k) => li.classList.toggle('is-active', k === active));
      btn.setAttribute('aria-activedescendant', it[active].id);
      it[active].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      if (wrap.classList.contains('is-open')) return;
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      const it = items();
      const k = it.findIndex((li) => +li.dataset.index === sel.selectedIndex);
      highlight(k >= 0 ? k : 0);
    }
    function close() {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('aria-activedescendant');
    }
    function choose(li) {
      sel.selectedIndex = +li.dataset.index;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      close();
      btn.focus();
    }

    btn.addEventListener('click', () => { btn.focus(); (wrap.classList.contains('is-open') ? close() : open()); });
    list.addEventListener('mousedown', (e) => e.preventDefault());
    list.addEventListener('click', (e) => { const li = e.target.closest('.select__opt'); if (li) choose(li); });
    list.addEventListener('mousemove', (e) => { const li = e.target.closest('.select__opt'); if (li) highlight(items().indexOf(li)); });
    btn.addEventListener('keydown', (e) => {
      const isOpen = wrap.classList.contains('is-open');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!isOpen) open(); else highlight(active + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Home' && isOpen) { e.preventDefault(); highlight(0); }
      else if (e.key === 'End' && isOpen) { e.preventDefault(); highlight(items().length - 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && isOpen) { e.preventDefault(); choose(items()[active]); }
      else if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
      else if (e.key === 'Tab') close();
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        const it = items(); const k = e.key.toLowerCase();
        const start = isOpen ? active + 1 : 0;
        const hit = [...it.slice(start), ...it.slice(0, start)].find((li) => li.textContent.trim().toLowerCase().startsWith(k));
        if (hit) { if (!isOpen) open(); highlight(it.indexOf(hit)); }
      }
    });
    document.addEventListener('pointerdown', (e) => { if (!wrap.contains(e.target)) close(); });
    sel.addEventListener('change', () => { render(); wrap.classList.remove('is-invalid'); });
    window.addEventListener('site:lang', () => requestAnimationFrame(render));
    render();
  });
})();

/* ---------- Все формы сайта (инвестиции, наставничество, связь): проверка полей ----------
   Отправка пока не подключена — честно сообщаем об этом, ничего не делаем вид, что отправили. */
const siteForms = (() => {
  const uk = () => document.documentElement.lang === 'uk';
  const msg = {
    invalid: () => (uk() ? 'Заповніть, будь ласка, позначені поля.' : 'Please fill in the highlighted fields.'),
    demo: () => (uk() ? 'Демо: надсилання форми буде підключено пізніше.' : 'Demo: sending will be connected later.'),
  };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  // Проверяет обязательные поля внутри scope (вся форма или один шаг), подсвечивает и ставит фокус на первое пустое.
  function check(scope) {
    let ok = true;
    for (const el of scope.querySelectorAll('[required]')) {
      const v = (el.value || '').trim();
      const bad = el.type === 'checkbox' ? !el.checked : !v || (el.type === 'email' && !emailOk(v));
      if (el.type === 'checkbox') el.closest('.check').classList.toggle('is-invalid', bad);
      else if (el._trigger) el.closest('.select').classList.toggle('is-invalid', bad);
      else el.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { (el._trigger || el).focus(); ok = false; }
    }
    return ok;
  }
  document.querySelectorAll('form.form').forEach((form) => {
    const status = form.querySelector('.form__status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form._beforeSubmit && !form._beforeSubmit()) return;
      const ok = check(form);
      if (status) status.textContent = ok ? msg.demo() : msg.invalid();
    });
    form.addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.removeAttribute('aria-invalid');
      if (e.target.type === 'checkbox' && e.target.checked && e.target.closest('.check')) e.target.closest('.check').classList.remove('is-invalid');
      if (status && status.textContent) status.textContent = '';
    });
  });
  return { check, msg };
})();

/* ---------- Диалоги: заявка на наставничество (шаги-папки) и Get in touch ---------- */
(() => {
  let opener = null;
  const open = (d) => {
    opener = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('has-dialog');
    // Компьютер — сразу в первое поле; телефон — на заголовок (без клавиатуры и рамки на крестике)
    const first = d.querySelector('.step:not([hidden]) input, .form input');
    const title = d.querySelector('.sheet__title');
    if (first && matchMedia('(hover: hover)').matches) first.focus({ preventScroll: true });
    else if (title) title.focus({ preventScroll: true });
  };
  const close = (d) => { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-dialog]');
    if (!t) return;
    const d = document.getElementById(`dlg-${t.dataset.dialog}`);
    if (!d) return;
    e.preventDefault();
    open(d);
  });
  document.querySelectorAll('dialog.sheet').forEach((d) => {
    d.addEventListener('close', () => {
      document.documentElement.classList.remove('has-dialog');
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    });
    d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => close(d)));
    // Клик по затемнению вокруг листа закрывает диалог
    d.addEventListener('click', (e) => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left) close(d); } });
  });

  // Шаги: «Далее» проверяет текущий лист; вкладки открывают пройденные шаги и следующий за ними.
  document.querySelectorAll('.form--steps').forEach((form) => {
    const tabs = [...form.querySelectorAll('.tab')];
    const steps = [...form.querySelectorAll('.step')];
    const prev = form.querySelector('[data-prev]');
    const next = form.querySelector('[data-next]');
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector('.form__status');
    let cur = 0;
    let reached = 0;
    const show = (i, focus) => {
      cur = i;
      reached = Math.max(reached, i);
      steps.forEach((s, k) => { s.hidden = k !== i; s.classList.toggle('is-in', k === i); });
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        t.classList.toggle('is-done', k < reached || (k < i));
      });
      prev.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      submit.hidden = i !== steps.length - 1;
      if (status) status.textContent = '';
      if (focus) tabs[i].focus();
      const sheet = form.closest('.sheet');
      if (sheet) sheet.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const go = (i) => {
      if (i > cur) {
        for (let k = cur; k < i; k++) if (!siteForms.check(steps[k])) { show(k); if (status) status.textContent = siteForms.msg.invalid(); return; }
      }
      show(i);
    };
    next.addEventListener('click', () => go(cur + 1));
    prev.addEventListener('click', () => show(cur - 1));
    tabs.forEach((t, k) => t.addEventListener('click', () => { if (k <= reached + 1) go(k); }));
    form.querySelector('.tabs').addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const k = Math.max(0, Math.min(tabs.length - 1, cur + d));
      if (k <= reached + 1) { go(k); tabs[cur].focus(); }
    });
    // Перед отправкой — все шаги по порядку: открываем первый, где что-то не заполнено.
    form._beforeSubmit = () => {
      for (let k = 0; k < steps.length; k++) if (!siteForms.check(steps[k])) { show(k); return k === steps.length - 1; }
      return true;
    };
  });
})();

/* ---------- Strategic Investment: закреплённая кнопка, выбор проекта, форма ---------- */
(() => {
  const list = document.querySelector('.invest');
  const formSec = document.getElementById('invest-form');
  const cta = document.querySelector('.invest-cta');
  const form = formSec && formSec.querySelector('.form');
  if (!list || !formSec || !cta || !form) return;

  // Кнопка видна, пока на экране список проектов, и прячется, когда доходим до формы.
  cta.hidden = false;
  let inList = false;
  let inForm = false;
  // Карточка фонда GIIG (вариант 3) — со своей кнопкой; плавающая появляется с блока Funds.
  const hub = list.querySelector('.hub');
  let inHub = false;
  const sync = () => cta.classList.toggle('is-shown', inList && !inForm && !inHub);
  if ('IntersectionObserver' in window) {
    // Карточка «держит» кнопку, пока занимает низ экрана; как только снизу показался блок Funds — кнопка появляется.
    if (hub) new IntersectionObserver(([e]) => { inHub = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }, { rootMargin: '-80% 0px 0px 0px' }).observe(hub);
    new IntersectionObserver(([e]) => { inList = e.isIntersecting; sync(); }, { rootMargin: '-35% 0px -35% 0px' }).observe(list);
    new IntersectionObserver(([e]) => { inForm = e.isIntersecting; sync(); }, { threshold: 0.05 }).observe(formSec);
  }

  // «Request details» у проекта: переходим к форме и подставляем проект.
  const select = form.elements.project;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-project]');
    if (!a) return;
    const opt = [...select.options].find((o) => o.text === a.dataset.project);
    if (opt) { select.value = opt.value || opt.text; select.dispatchEvent(new Event('change')); }
  });

})();

/* ---------- Варианты: линия времени течёт вниз со скроллом, линии сфер прорисовываются ---------- */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Оглавление: линия сферы рисуется слева направо, когда сфера входит в экран
  const groups = document.querySelectorAll('.pf-group');
  if (groups.length) {
    if (reduce || !('IntersectionObserver' in window)) groups.forEach((g) => g.classList.add('is-drawn'));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -15% 0px' });
      groups.forEach((g) => io.observe(g));
    }
  }

  const tl = document.querySelector('.tl');
  if (!tl) return;
  const items = [...tl.querySelectorAll('.tl-item')];
  if (reduce) { tl.style.setProperty('--tl', '1'); items.forEach((it) => it.classList.add('is-on')); return; }
  // Положения точек внутри линии считаем один раз (и при смене ширины), в кадре читаем только рамку линии.
  let dots = [];
  let lastW = 0;
  const measure = () => {
    lastW = innerWidth;
    dots = items.map((it) => { const d = it.querySelector('.tl-item__dot'); return it.offsetTop + d.offsetTop + d.offsetHeight / 2; });
  };
  let raf = 0;
  let lastP = -1;
  const update = () => {
    raf = 0;
    const r = tl.getBoundingClientRect();
    if (!r.height) return; // на мобайле линия скрыта — вместо неё раскрывашки
    const z = tl.offsetHeight ? r.height / tl.offsetHeight : 1; // мобайл масштабируется zoom
    const mark = innerHeight * 0.7; // линия «дотекает» до 70% высоты экрана
    const p = Math.max(0, Math.min(1, (mark - r.top) / r.height));
    if (Math.abs(p - lastP) < 0.0005) return;
    lastP = p;
    tl.style.setProperty('--tl', p.toFixed(4));
    const reach = (p * r.height) / z;
    items.forEach((it, k) => { if (dots[k] <= reach) it.classList.add('is-on'); else it.classList.remove('is-on'); });
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(update); };
  measure();
  update();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== lastW) measure(); lastP = -1; kick(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); lastP = -1; kick(); });
})();

/* ---------- Переход «проекты → форма» ступенями ----------
   Форма заходит на низ блока проектов на высоту ступеней P. Три колонки растут снизу вверх (левая раньше),
   карточки над колонкой поднимаются, когда ступень до них дошла (как цифры в About), остальное — вместе с самой высокой.
   Содержимое формы всё время в 120px под самой низкой ступенью: заголовок поднимается вместе со ступенями,
   никакой пустой зелёной «дыры» над ним. В кадре — одно измерение и только transform. */
(() => {
  const sec = document.getElementById('invest-form');
  const inv = document.querySelector('.invest');
  const box = sec && sec.querySelector('.fstairs');
  if (!sec || !inv || !box || !sec.querySelector(':scope > .fx-bg') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = [...box.children]; // три ступени (сами колонки рисует clip-path градиента)
  const bg = sec.querySelector(':scope > .fx-bg');
  let E = 0;
  const content = [...sec.children].filter((el) => !el.matches('.fstairs, .fx-bg'));
  const mq = matchMedia('(max-width: 1023px)');
  const zoom = () => (mq.matches ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mz')) || 1 : 1);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const smooth = (x) => x * x * (3 - 2 * x);
  const LAG = 0.14;
  const GAP = 48;
  let P = 0;
  let edges = [];
  let items = []; // { el, cols: [k…] }
  let rest = [];
  let free = [];
  const last = new WeakMap();
  const tf = (el, v) => { if (last.get(el) === v) return; last.set(el, v); el.style.transform = v; };
  // Высота ступени: плавный старт, дальше — ровный рост без остановки. Последняя доходит ровно до P в конце,
  // передние к этому моменту выше на свой сдвиг и уже ушли за верх экрана — выравнивания на виду нет.
  const SPAN = 1 - (3 - 1) * LAG;
  const EA = 0.35;
  const ease = (t) => (t <= 0 ? 0 : t < EA ? (t * t) / (2 * EA) : t - EA / 2) / (1 - EA / 2);
  const hAt = (p, k) => ease((p - k * LAG) / SPAN) * P;
  const HC = () => Math.ceil(ease(1 / SPAN) * P) + 2; // высота самой высокой ступени в конце
  // Старт — когда низ блока проектов (основание ступеней) на нижней кромке экрана: последний ряд карточек уже виден,
  // до этого ничего не двигается. Конец — когда последняя ступень дошла до верха экрана (выравнивание уже за краем).
  const progress = (bgTop, vh) => clamp01((vh - bgTop) / Math.max(1, vh - P * zoom()));

  function build() {
    [...content, ...inv.children, ...inv.querySelectorAll('.pcards > *')].forEach((el) => { el.style.transform = ''; last.delete(el); });
    const z = zoom();
    const vh = innerHeight / z;
    P = Math.round(vh * 0.55); // последняя ступень; передние выше на свой сдвиг и уходят за верхний край
    sec.style.setProperty('--fs', `${P}px`);
    const W = sec.clientWidth;
    const pad = mq.matches ? 16 : 40;
    const gut = mq.matches ? 8 : 12;
    // Колонки по сетке карточек (три в ряд); на телефоне и в списке — по третям той же ширины.
    edges = [0, 1, 2].map((k) => (k === 0 ? 0 : Math.round(pad + ((W - 2 * pad) * k) / 3 - gut)));
    E = HC() - P;
    sec.style.setProperty('--fse', `${E}px`);
    last.delete(bg);
    // Ступени — три колонки с копией того же градиента внутри; колонку двигаем вверх, копию — обратно,
    // и градиент стоит на месте. Только transform: телефон не перерисовывает градиент с зерном каждый кадр
    // (раньше ступени вырезал clip-path — это и давало рывки). Основной фон — ниже основания ступеней.
    bg.style.clipPath = `inset(${E + P}px 0 0 0)`;
    const bgH = bg.offsetHeight;
    cols.forEach((c, k) => {
      const right = k < 2 ? edges[k + 1] : W;
      c.style.left = `${edges[k]}px`;
      c.style.width = `${right - edges[k] + (k < 2 ? 1 : 0)}px`;
      let inner = c.firstElementChild;
      if (!inner) { inner = bg.cloneNode(true); inner.removeAttribute('style'); c.appendChild(inner); }
      inner.style.cssText = `position:absolute;top:0;left:${-edges[k]}px;width:${W}px;height:${bgH}px;clip-path:none`;
      last.delete(c); last.delete(inner);
    });
    const grids = inv.querySelectorAll('.pcards');
    const grid = grids[grids.length - 1];
    const ir = inv.getBoundingClientRect();
    const base = grid ? [...grid.children] : [inv.lastElementChild];
    items = base.map((el) => {
      const r = el.getBoundingClientRect();
      const x0 = (r.left - ir.left) / z;
      const x1 = (r.right - ir.left) / z;
      const ks = [0, 1, 2].filter((k) => x1 > edges[k] + 1 && x0 < (k < 2 ? edges[k + 1] : W) - 1);
      return { el, ks, bottom: (r.bottom - ir.top) / z };
    });
    rest = [...inv.children].filter((el) => el !== grid && !(grid == null && el === inv.lastElementChild));
    const H = inv.offsetHeight;
    // Сколько каждая ступень вырастет, прежде чем подойдёт к нижней карточке своей колонки на GAP
    free = [0, 1, 2].map((k) => {
      const b = items.filter((it) => it.ks.includes(k)).map((it) => it.bottom);
      return H - (b.length ? Math.max(...b) : 0) - GAP;
    });
  }

  let raf = 0;
  let lastP = -1;
  function frame() {
    raf = 0;
    const z = zoom();
    const vh = innerHeight;
    const r = sec.getBoundingClientRect();
    const bgTop = r.top + P * z;
    // Вне перехода прогресс 0 или 1: один раз дописываем крайнее положение и дальше ничего не пересчитываем
    // (раньше при быстрой прокрутке назад карточки оставались сдвинутыми).
    const p = progress(bgTop, vh);
    if (p === lastP) return;
    lastP = p;
    let minH = Infinity;
    const push = [0, 0, 0];
    const ys = cols.map((c, k) => {
      const h = hAt(p, k);
      minH = Math.min(minH, h);
      push[k] = Math.max(0, h - free[k]);
      return (E + P - h).toFixed(1);
    });
    cols.forEach((c, k) => {
      tf(c, `translate3d(0, ${ys[k]}px, 0)`);
      tf(c.firstElementChild, `translate3d(0, ${-ys[k]}px, 0)`);
    });
    const maxPush = Math.max(...push);
    for (const it of items) {
      const v = Math.max(0, ...it.ks.map((k) => push[k]));
      tf(it.el, v > 0.05 ? `translate3d(0, ${(-v).toFixed(1)}px, 0)` : '');
    }
    for (const el of rest) tf(el, maxPush > 0.05 ? `translate3d(0, ${(-maxPush).toFixed(1)}px, 0)` : '');
    const down = P - minH;
    // Форма проявляется плавно, пока поднимается за ступенями
    const op = p >= 1 ? '' : smooth(clamp01((p - 0.2) / 0.6)).toFixed(3);
    for (const el of content) {
      tf(el, down > 0.05 ? `translate3d(0, ${down.toFixed(1)}px, 0)` : '');
      if (el.style.opacity !== op) el.style.opacity = op;
    }
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // Переход к форме по ссылкам: встаём туда, где ступени уже закрыли экран, а заголовок — у верха.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#invest-form"]');
    if (!a) return;
    e.preventDefault();
    const z = zoom();
    const vh = innerHeight;
    const now = sec.getBoundingClientRect().top + P * z;
    scrollTo({ top: scrollY + (now - P * z), behavior: 'smooth' }); // конец перехода: заголовок формы у верха
  });

  let lastW = innerWidth;
  build();
  frame();
  addEventListener('scroll', kick, { passive: true });
  const rebuild = () => { build(); lastP = -1; frame(); };
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; build(); } lastP = -1; kick(); });
  if (document.fonts) document.fonts.ready.then(rebuild);
  addEventListener('load', rebuild);
})();

/* ---------- Мобайл, Portfolio: сферы раскрываются; пока открытая сфера на экране — внизу «Свернуть» ---------- */
(() => {
  const items = [...document.querySelectorAll('.acc__item')];
  const close = document.querySelector('.acc-close');
  if (!items.length || !close) return;
  document.body.appendChild(close); // fixed внутри блока с transform не держится у экрана — выносим в body
  close.hidden = false;
  const visible = new Set();
  const sync = () => {
    const open = items.filter((it) => it.classList.contains('is-open') && visible.has(it));
    close.classList.toggle('is-shown', open.length > 0);
  };
  const set = (it, on) => {
    it.classList.toggle('is-open', on);
    const btn = it.querySelector('.acc__btn');
    const panel = it.querySelector('.acc__panel');
    btn.setAttribute('aria-expanded', String(on));
    panel.inert = !on;
    sync();
  };
  items.forEach((it) => it.querySelector('.acc__btn').addEventListener('click', () => set(it, !it.classList.contains('is-open'))));
  if ('IntersectionObserver' in window) {
    // «На экране» — когда раскрытый список занимает хотя бы низ экрана (заголовок сферы может уже уйти вверх)
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      sync();
    }, { rootMargin: '0px 0px -20% 0px' });
    items.forEach((it) => io.observe(it));
  }
  // Сворачиваем ту открытую сферу, что сейчас на экране, и возвращаемся к её заголовку
  close.addEventListener('click', () => {
    const open = items.filter((it) => it.classList.contains('is-open') && visible.has(it));
    const it = open[open.length - 1];
    if (!it) return;
    const head = it.querySelector('.acc__btn');
    const top = head.getBoundingClientRect().top;
    set(it, false);
    // Плавно возвращаемся к заголовку сферы вместе со сворачиванием (раньше — мгновенный прыжок)
    if (top < 80) {
      // Каждый кадр подтягиваемся к заголовку на долю оставшегося пути (положение сверяем заново:
      // выше блок сам едет вместе со ступенями, поэтому заранее посчитанная точка промахивалась)
      const t0 = performance.now();
      const step = (now) => {
        const e = head.getBoundingClientRect().top - 80;
        if (Math.abs(e) < 1 || now - t0 > 1200) return;
        scrollTo({ top: Math.max(0, scrollY + e * 0.1), behavior: 'instant' });
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    if (matchMedia('(hover: hover)').matches) head.focus({ preventScroll: true }); // на телефоне без рамки фокуса
  });
})();
