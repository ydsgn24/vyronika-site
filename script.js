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
