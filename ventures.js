// Global Ventures & Ecosystems: колесо из 22 брендов и карточка выбранного.
// Десктоп: секция закреплена, прокрутка страницы вращает колесо.
// Мобильный: стрелки, свайп влево/вправо, тап по названию.
(() => {
  // Порядок 01–22 как в брифе. Описания брендов ждём от клиента — пока у всех одинаковая заготовка.
  const BRANDS = [
    'GIIG Global',
    'The Sortzaile',
    'V12 Advisory',
    'NLI Capital',
    'Wellnester',
    'World Proficare',
    'Veqvion',
    'W-ON | Wealth On & Up',
    'Vitaguru',
    'Vitacode',
    'The Auctoria',
    'Auctoria Stars',
    'Proficare Academy',
    'Reon',
    'The Provenance',
    'Equivium',
    'Vera de la Vera',
    'Vera Sortzaile',
    'Sortzaile Life',
    'Sortzaile Experiences & Events',
    'Global Media Network',
    'Global Content Studio',
  ];

  const section = document.querySelector('.ventures');
  if (!section) return;
  const stage = section.querySelector('.ventures__stage');
  const wheel = section.querySelector('.wheel');
  const panel = section.querySelector('.ventures__panel');
  const card = section.querySelector('.venture');
  const label = section.querySelector('.ventures__label');

  const N = BRANDS.length;
  const COPIES = 3; // колесо бесконечное: за последним брендом снова идёт первый
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileMq = window.matchMedia('(max-width: 1023px)');
  const lang = () => (window.siteI18n ? window.siteI18n.lang : 'en');
  const mod = (n, m) => ((n % m) + m) % m;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ---------- Колесо ---------- */
  const items = [];
  for (let k = 0; k < N * COPIES; k++) {
    const i = k % N;
    const copy = Math.floor(k / N);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wheel__item';
    b.textContent = BRANDS[i];
    b.dataset.index = i;
    if (copy !== 1) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    wheel.appendChild(b);
    items.push({ el: b, i, v: i + (copy - 1) * N });
  }

  let geo = null;
  function measure() {
    const mobile = mobileMq.matches;
    const W = stage.clientWidth;
    const H = wheel.clientHeight;
    const base = items.slice(N, 2 * N).map((it) => it.el.offsetWidth);
    for (const it of items) it.w = base[it.i];
    const maxW = Math.max(...base);
    const itemH = items[0].el.offsetHeight;
    if (mobile) {
      // Колесо — в левой части экрана (левая половина крутит бренды, правая листает страницу),
      // постоянный центр, видно по 3–4 пункта в каждую сторону.
      const R = 360;
      const step = 6; // плотнее: меньше расстояние между пунктами
      const scale = 1.3;
      const maxDeg = Math.min(25, (Math.asin(Math.min(1, (H / 2) / R)) * 180) / Math.PI);
      geo = { mobile, R, step, cx: 52 - R, cy: H / 2, itemH, scale, maxDeg }; // 52: крайние пункты дуги не упираются в край экрана
    } else {
      const scale = 22 / 15;
      const R = Math.max(360, H * 0.56);
      const panelLeft = panel.offsetLeft;
      const x = Math.min(W * 0.364, panelLeft - 56 - maxW * scale);
      geo = { mobile, R, step: 5.5, cx: x - R, cy: H / 2, itemH, scale, maxDeg: 80 };
    }
  }

  let pos = 0;      // показанное положение колеса (дробное)
  let target = 0;   // куда колесо едет
  let active = -1;

  function render() {
    const { R, step, cy, itemH, maxDeg } = geo;
    const { cx } = geo;
    for (const it of items) {
      const o = mod(it.v - pos + N * 1.5, N * COPIES) - N * 1.5; // ближайшее смещение от активного
      const deg = o * step;
      const el = it.el;
      if (Math.abs(deg) > maxDeg) {
        if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
        continue;
      }
      const near = Math.max(0, 1 - Math.abs(o));
      const s = 1 + (geo.scale - 1) * near;
      el.style.visibility = '';
      const rx = geo.centered ? R - (it.w * s) / 2 : R;
      el.style.transform = `translate(${cx.toFixed(2)}px, ${(cy - itemH / 2).toFixed(2)}px) rotate(${deg.toFixed(3)}deg) translateX(${rx.toFixed(2)}px) scale(${s.toFixed(4)})`;
      el.style.setProperty('--near', near.toFixed(3));
      el.style.opacity = (1 - 0.65 * (Math.abs(deg) / maxDeg) ** 1.5).toFixed(3);
    }
  }

  /* ---------- Карточка бренда ---------- */
  function titleHtml(name) {
    let first;
    let rest;
    if (name.includes(' | ')) {
      const [a, b] = name.split(' | ');
      first = `${a} |`;
      rest = b;
    } else {
      const words = name.split(' ');
      if (words.length === 1) { first = ''; rest = name; } else { first = words[0]; rest = words.slice(1).join(' '); }
    }
    const lines = [];
    if (first) lines.push(`<span class="venture__line"><span style="--d: 0ms">${esc(first)}</span></span>`);
    lines.push(`<span class="venture__line"><span style="--d: ${first ? 90 : 0}ms">${esc(rest)}</span></span>`);
    return lines.join('');
  }

  const PLACEHOLDER = {
    en: '[Brand description from the client: two or three sentences about what the company does, the markets it works in and its role in the portfolio]',
    uk: '[Опис бренду від клієнта: два-три речення про те, чим займається компанія, на яких ринках працює і яку роль відіграє в портфелі]',
  };

  function cardHtml(i, l) {
    return `<h3 class="venture__title">${titleHtml(BRANDS[i])}</h3>`
      + `<p class="venture__text venture__fade" style="--d: 160ms">${PLACEHOLDER[l] || PLACEHOLDER.en}</p>`;
  }

  const numEl = section.querySelector('.ventures__num');
  const numHtml = (i) => `${String(i + 1).padStart(2, '0')}<span> / ${N}</span>`;

  function setActive(i) {
    if (i === active) return;
    active = i;
    card.innerHTML = cardHtml(i, lang());
    numEl.innerHTML = numHtml(i);
    for (const it of items) {
      if (it.i === i && it.v === i) it.el.setAttribute('aria-current', 'true');
      else it.el.removeAttribute('aria-current');
    }
  }

  // Высота карточки — по самому длинному бренду, чтобы логотип и стрелки не прыгали.
  function fitCardHeight() {
    const probe = card.cloneNode(false);
    probe.removeAttribute('aria-live');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;visibility:hidden;left:0;right:0;min-height:0;';
    probe.classList.add('is-probe');
    card.parentNode.appendChild(probe);
    probe.style.width = `${card.clientWidth}px`;
    let max = 0;
    for (let i = 0; i < N; i++) {
      probe.innerHTML = cardHtml(i, lang());
      max = Math.max(max, probe.offsetHeight);
    }
    probe.remove();
    card.style.minHeight = `${Math.ceil(max)}px`;
  }

  /* ---------- Движение ---------- */
  let raf = 0;
  function tick() {
    raf = 0;
    const k = reduceMotion ? 1 : (geo.mobile ? 0.14 : 0.16);
    pos += (target - pos) * k;
    if (Math.abs(target - pos) < 0.001) pos = target;
    render();
    setActive(mod(Math.round(pos), N));
    if (pos !== target) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // Ближайший путь по кругу.
  // Бесконечный круг: после 22 снова 01 (ближайший путь).
  function goTo(i, v) {
    const o = mod(v - target + N * 1.5, N * COPIES) - N * 1.5;
    target = Math.round(target + o);
    kick();
  }

  const step = (d) => { target = Math.round(target) + d; kick(); };

  // Десктоп: колёсико мыши листает бренды только над колесом (левая часть).
  // Справа — обычная прокрутка страницы к следующему блоку.
  let wheelAcc = 0;
  let aligning = false;
  let snapTimer = 0;
  stage.addEventListener('wheel', (e) => {
    if (geo.mobile || e.ctrlKey || section.classList.contains('ventures--intro')) return; // в «главе» без колеса — обычная прокрутка
    const panelLeft = panel.getBoundingClientRect().left;
    if (e.clientX >= panelLeft - 24) return;
    const top = blockTop();
    if (top > window.innerHeight * 0.35) return; // блок далеко — обычная прокрутка страницы
    if (-top > REST) return; // блок уже уходит под шторку — листаем страницу
    if (top > 2) {
      // Блок подъезжает: доводим его ровно до верха экрана, колесо пока не крутим.
      if (e.deltaY <= 0) return;
      e.preventDefault();
      if (!aligning) {
        aligning = true;
        window.scrollTo({ top: window.scrollY + top, behavior: reduceMotion ? 'auto' : 'smooth' });
        setTimeout(() => { aligning = false; }, 600);
      }
      return;
    }
    const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    e.preventDefault();
    if (aligning) return;
    wheelAcc += dy;
    // Шаг колеса — примерно 100px прокрутки; трекпад листает плавно, мышь — по одному бренду.
    const steps = wheelAcc / 100;
    if (Math.abs(steps) >= 1) {
      const n = Math.trunc(steps);
      target = Math.round(target) + n;
      wheelAcc -= n * 100;
      kick();
    }
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => { wheelAcc = 0; }, 180);
  }, { passive: false });

  wheel.addEventListener('click', (e) => {
    if (geo.mobile) return; // на мобайле — только стрелки
    const b = e.target.closest('.wheel__item');
    if (!b) return;
    const it = items.find((x) => x.el === b);
    goTo(it.i, it.v);
  });

  section.querySelectorAll('[data-step]').forEach((b) => {
    b.addEventListener('click', () => step(Number(b.dataset.step)));
  });

  wheel.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    step(d);
  });

  // Мобайл: бренды переключаются только стрелками — палец по колесу просто листает страницу.

  // Переход About → Ventures «ступенями»: снизу About поднимаются зелёные колонки, левая раньше остальных.
  // Каждая цифра едет вверх на своей ступеньке, а всё, что выше в блоке, поднимается вместе с самой высокой.
  const about = document.querySelector('.about');
  const stairs = about && about.querySelector('.stairs');
  const statItems = about ? [...about.querySelectorAll('.stat')] : [];
  const lifted = about ? [...about.querySelectorAll('.about__grid, .quote--desktop')] : [];
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const smooth = (x) => x * x * (3 - 2 * x);
  let cols = [];

  const GAP = 64; // зазор между цифрой и ступенью
  // Геометрия, снятая один раз при сборке (px макета): во время скролла ничего не измеряем,
  // меняем только transform — так браузер не пересчитывает раскладку на каждом кадре.
  let H = 0;
  let labelOff = 0; // верх заголовка от верха зелёного блока

  function layoutTop(el, root) {
    let y = 0;
    for (let n = el; n && n !== root; n = n.offsetParent) y += n.offsetTop;
    return y;
  }

  // Прилипание и уход блока (px макета): OV — насколько блок начинается выше конца About,
  // REST — участок, где блок стоит на месте и колесо крутится, EXIT — путь бежевой шторки.
  let OV = 0;
  let REST = 0; // экранные px (для колёсика мыши)
  let restL = 0;
  let exitL = 0;
  let stageH = 0;
  const zoomNow = () => (mobileMq.matches ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mz')) || 1) : 1);
  const blockTop = () => section.getBoundingClientRect().top + OV * zoomNow();
  const cover = section.querySelector('.ventures__cover');
  const intro = section.classList.contains('ventures--intro');
  let HmaxB = 0;
  let E0 = 0; // «Глава»: сдвиг содержимого в момент, когда экран прилип к верху; дальше он постоянный — его держит вёрстка
  const inner = section.querySelector(':scope > .pf');
  const glowEl = section.querySelector('.ventures__glow');
  const grainEl = section.querySelector('.ventures__grain');
  const riders = [label, wheel, numEl, panel];
  let riderBase = riders.map(() => ''); // собственный transform из CSS (панель на десктопе центрируется сдвигом)

  // Расчётная точка прилипания (экранные px от верха экрана до конца About): та же формула, что в draw().
  function pinPoint(z) {
    const vh = window.__vh || window.innerHeight;
    if (!stairs || !cols.length) return 0;
    const Hmax = Math.min(H, vh / z);
    const n = cols.length;
    const lag = mobileMq.matches ? 0.1 : 0.14;
    for (let top = vh; top > 0; top -= 2) {
      const p = clamp01((vh - top) / vh);
      let minH = Hmax;
      for (let k = 0; k < n; k++) minH = Math.min(minH, smooth(clamp01((p - k * lag) / (1 - (n - 1) * lag))) * Hmax);
      if (labelOff + minH - 100 >= top / z) return top;
    }
    return 0;
  }

  function buildStairs() {
    const z0 = zoomNow();
    const vhL = (window.__vh || window.innerHeight) / z0;
    restL = Math.round(vhL * 0.3);
    exitL = Math.round(vhL * 0.9);
    REST = restL * z0;
    section.style.setProperty('--exit', `${restL + exitL}px`);
    stageH = stage.offsetHeight;
    // Следующий блок подтягиваем на высоту сцены: он сам наезжает на закреплённый зелёный экран обычной прокруткой.
    // Без этого после шторки оставался целый пустой экран бежевого, и только под ним начинался следующий блок.
    const next = section.nextElementSibling;
    if (next && !intro) { next.classList.add('after-ventures'); next.style.marginTop = `${-stageH}px`; }
    labelOff = layoutTop(label, stage);
    riderBase = riders.map((el) => {
      setTf(el, '');
      const t = getComputedStyle(el).transform;
      return t && t !== 'none' ? t : '';
    });
    if (!stairs) return;
    statItems.forEach((el) => setTf(el, ''));
    H = about.offsetHeight;
    const W = about.clientWidth;
    const items = statItems.map((el) => ({
      el, left: Math.round(layoutLeft(el)),
      bottom: layoutTop(el, about) + el.offsetHeight,
    }));
    // Колонки по позициям цифр: край ступени — левее цифры на поле (как на видео).
    const lefts = [...new Set(items.map((r) => r.left))].sort((x, y) => x - y);
    const gutter = geo && geo.mobile ? 16 : 40;
    const edges = lefts.map((x, k) => (k === 0 ? 0 : Math.max(0, x - gutter)));
    stairs.innerHTML = '';
    cols = edges.map((x, k) => {
      const el = document.createElement('span');
      el.className = 'stairs__col';
      const right = k < edges.length - 1 ? edges[k + 1] : W;
      el.style.left = `${x}px`;
      el.style.width = `${right - x + 1}px`; // +1 — без щелей между колонками
      el.style.height = `${H}px`;
      el.style.transform = `translate3d(0, ${H}px, 0)`;
      stairs.appendChild(el);
      const mine = items.filter((r) => r.left === lefts[k]);
      // Насколько ступень вырастет, прежде чем подойдёт к нижней цифре колонки на GAP.
      const free = Math.max(0, H - Math.max(...mine.map((r) => r.bottom)) - GAP);
      return { el, free, stats: mine.map((r) => r.el) };
    });
    // OV — ровно та точка, где экран по расчёту встаёт к верху. Тогда sticky включается именно там,
    // а до неё блок едет вместе со страницей: скрипт нигде не «держит» блок против скролла (это лагало).
    OV = Math.round(pinPoint(z0) / z0);
    section.style.setProperty('--ov', `${OV}px`);
    // Вариант «глава»: содержимое (оглавление / линия времени) лежит внутри блока поверх закреплённого градиента.
    // Начинается ровно там, где фон стал зелёным (OV), сцена с градиентом держится до конца блока.
    // Заранее подтягиваем содержимое на полную высоту ступеней: после перехода оно стоит сразу под зелёной линией,
    // а во время перехода draw() опускает его ровно на недостающую высоту — блок поднимается вместе со ступенями.
    HmaxB = stairs ? Math.min(H, vhNow() / z0) : 0;
    if (intro && inner) {
      // Сколько ступени ещё не доросли в момент прилипания (OV): эту часть сдвига отдаём вёрстке,
      // чтобы после прилипания ни фон, ни содержимое, ни следующий блок скрипт уже не двигал —
      // их ведёт браузер обычной прокруткой и sticky (так мы в прошлый раз и убрали тряску).
      const vhS = vhNow();
      const pPin = clamp01((vhS - OV * z0) / vhS);
      const HmaxS = Math.min(H, vhS / z0);
      const n = cols.length;
      const lag = mobileMq.matches ? 0.1 : 0.14;
      let mn = HmaxS;
      for (let k = 0; k < n; k++) mn = Math.min(mn, smooth(clamp01((pPin - k * lag) / (1 - (n - 1) * lag))) * HmaxS);
      E0 = Math.max(0, HmaxB - mn);
      inner.style.marginTop = `${OV - stageH - HmaxB + E0}px`;
    }
  }

  function layoutLeft(el) {
    let x = 0;
    for (let n = el; n && n !== about; n = n.offsetParent) x += n.offsetLeft;
    return x;
  }

  // Переход считается раз за кадр (requestAnimationFrame) по положению скролла.
  let shown = -1;
  let sraf = 0;
  const vhNow = () => window.__vh || window.innerHeight;

  function frame() {
    sraf = 0;
    const vh = vhNow();
    const sr = section.getBoundingClientRect(); // единственное измерение за кадр
    const top = sr.top + OV * zoomNow(); // верх блока «как раньше» — там, где кончается About
    // Начинаем, когда низ About на нижней кромке экрана; заканчиваем, когда зелёный блок дошёл до верха.
    const p = clamp01((vh - top) / vh);
    // Без сглаживания: ступени, цифры и блок идут строго за скроллом, иначе блок
    // прыгает вместе со страницей и потом догоняет ступени — это и была «тряска».
    shown = p;
    draw(vh, top, p, sr);
  }

  // Пишем в DOM только изменившиеся значения: переменные на .ventures__stage пересчитывают стили
  // всех пунктов колеса, поэтому повторять одинаковое значение на каждом кадре дорого.
  const last = new WeakMap();
  function setVar(el, name, v) {
    const m = last.get(el) || {};
    if (m[name] === v) return;
    m[name] = v; last.set(el, m);
    el.style.setProperty(name, v);
  }
  function setTf(el, v) {
    const m = last.get(el) || {};
    if (m.tf === v) return;
    m.tf = v; last.set(el, m);
    el.style.transform = v;
  }

  function draw(vh, top, p, sr) {
    const z = zoomNow();
    // Ступени растут на высоту экрана, а не всего About: на мобайле About втрое выше экрана,
    // и полный рост превращал переход в рывок. Выше экрана закрывать нечего.
    const Hmax = Math.min(H, vh / z);
    let minH = Hmax;
    if (stairs && cols.length) {
      const n = cols.length;
      const lag = mobileMq.matches ? 0.1 : 0.14; // на мобайле вторая ступень трогается сразу за первой, но заметно отстаёт
      let maxPush = 0;
      cols.forEach((c, k) => {
        const h = smooth(clamp01((p - k * lag) / (1 - (n - 1) * lag))) * Hmax;
        minH = Math.min(minH, h);
        setTf(c.el, `translate3d(0, ${(H - h).toFixed(1)}px, 0)`);
        const push = Math.max(0, h - c.free);
        maxPush = Math.max(maxPush, push);
        for (const st of c.stats) setTf(st, push ? `translate3d(0, ${(-push).toFixed(1)}px, 0)` : '');
      });
      for (const el of lifted) setTf(el, maxPush ? `translate3d(0, ${(-maxPush).toFixed(1)}px, 0)` : '');
    }
    // Заголовок блока — на 100px ниже линии, где фон целиком стал зелёным (верх самой низкой ступени).
    // Низ About = верх зелёного блока, поэтому линия = top − minH. Выше верха экрана блок не поднимаем;
    // в начале перехода, наоборот, опускаем, чтобы отступ от линии был не меньше 100px.
    let lift = 0;
    if (stairs && cols.length) lift = Math.max(-vh / z, Math.min(Math.max(0, top / z), labelOff + minH - 100));
    // Где блок должен стоять (экранные px) и где его держит sticky; разницу добираем сдвигом.
    // Когда блок у верха, разница = 0: держит браузер, скрипт не двигает — нет тряски.
    // Где sticky держит сцену сам: не выше своего места в потоке (верх блока) — это важно, когда блок
    // короче экрана (свёрнутый список на телефоне); старая формула уводила сцену вверх и она прыгала.
    const natural = Math.max(sr.top, Math.min(0, sr.bottom - stageH * z));
    // «Глава»: до прилипания содержимое догоняет ступени (сдвиг extraNow), после — стоит в вёрстке.
    // После прилипания сцену держит sticky сам (want = natural): скрипт не двигает её против прокрутки.
    const extraNow = intro && inner && top > 0 ? Math.max(0, HmaxB - minH - E0) : 0;
    const pre = top > 0 ? top - lift * z : -1;
    const want = intro ? (pre > 0.5 ? pre : natural) : (top > 0 ? pre : natural);
    // Пока идут ступени, низ фона не заходит на следующий блок (тот идёт сразу за содержимым)
    if (intro) {
      const endB = sr.bottom + extraNow * z;
      const cut = pre > 0.5 ? Math.max(0, (want + stageH * z - endB) / z) : 0;
      setVar(stage, 'clip-path', cut > 0.5 ? `inset(0 0 ${cut.toFixed(1)}px 0)` : 'none');
    }
    const shiftL = (want - natural) / z;
    setTf(stage, Math.abs(shiftL) > 0.05 ? `translate3d(0, ${shiftL.toFixed(1)}px, 0)` : '');
    // Уход: следующий блок наезжает одним уровнем, содержимое зелёного экрана уезжает вверх медленнее (параллакс).
    if (intro && inner) {
      // Содержимое всегда в 100px под зелёной линией (верх самой низкой ступени) и идёт вверх вместе с ней.
      const extra = extraNow;
      const tf = extra > 0.05 ? `translate3d(0, ${extra.toFixed(1)}px, 0)` : '';
      setTf(inner, tf);
      // Следующий блок идёт сразу за содержимым: сдвигаем его так же, иначе он вылезал посреди перехода
      if (section.nextElementSibling) setTf(section.nextElementSibling, tf);
    }
    const e = top > 0 || intro ? 0 : smooth(clamp01((-top / z - restL) / exitL));
    const ch = e * stageH;
    const ride = e ? `translate3d(0, ${(-ch * 0.6).toFixed(1)}px, 0)` : '';
    riders.forEach((r, k) => setTf(r, `${riderBase[k]} ${ride}`.trim()));
    const labelNow = want + labelOff * z;
    const enter = smooth(clamp01((vh - labelNow) / (vh * 0.35)));
    // Проявление — прямо в элементы (opacity и translate идут на видеокарте, стили колеса не пересчитываются).
    const en = enter.toFixed(3);
    setVar(wheel, 'opacity', en);
    setVar(wheel, 'translate', `${((enter - 1) * 60).toFixed(1)}px 0`);
    for (const el of [panel, numEl]) {
      setVar(el, 'opacity', en);
      setVar(el, 'translate', `0 ${((1 - enter) * 40).toFixed(1)}px`);
    }
    // Градиенты и зерно проявляются вместе с содержимым, а не включаются в конце перехода.
    const glow = smooth(clamp01((vh - labelNow) / (vh * 0.6)));
    setVar(glowEl, 'opacity', glow.toFixed(3));
    setVar(grainEl, 'opacity', (0.05 * glow).toFixed(3));
    // Колесо ловит палец, когда сам блок (с учётом подъёма) стоит у верха экрана и полностью проявился.
    if (enter > 0.1) label.classList.add('is-visible');
  }

  const blend = () => { if (!sraf) sraf = requestAnimationFrame(frame); };
  window.addEventListener('scroll', blend, { passive: true });
  // На телефоне resize приходит каждый раз, когда Safari прячет/показывает панели при скролле.
  // Пересобираем всё только при смене ширины (поворот, другое окно), иначе — просто перерисовка.
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) { blend(); return; }
    lastW = window.innerWidth;
    layout();
    buildStairs();
    shown = -1;
    blend();
  });
  buildStairs();
  frame();

  function layout() {
    measure();
    fitCardHeight();
    target = Math.round(pos);
    render();
  }
  mobileMq.addEventListener('change', layout);
  window.addEventListener('site:lang', () => {
    const i = active;
    active = -1;
    setActive(i);
    fitCardHeight();
  });

  setActive(0);
  layout();
  pos = target;
  render();
  setActive(mod(Math.round(pos), N));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); buildStairs(); shown = -1; blend(); });
})();
