// Переключатель языка Eng / Укр.
// Английский текст берётся из разметки, украинский — из словаря ниже.
// Выбор запоминается (localStorage) и задаётся ссылкой ?lang=uk.
(() => {
  const UK = {
    'doc.title': 'Vyeronika Gamyeva — бізнес та інвестиційний портфель',
    'roles.aria': 'Засновниця, принципал, інвесторка та кураторка',
    'roles.1': 'Засновниця,',
    'roles.2': 'Принципал,',
    'roles.3': 'Інвесторка',
    'roles.4': '&amp; <em>Кураторка</em>',
    'menu.open': 'Відкрити меню',
    'lang.aria': 'Мова',
    'hero.lead': 'Створюю, володію та розвиваю бізнеси в різних галузях.',
    'cta.contact': 'Зв’язатися зі мною',
    'menu.aria': 'Меню',
    'menu.close': 'Закрити меню',
    'menu.nav': 'Головне меню',
    'nav.home': 'Головна',
    'nav.about': 'Про мене',
    'nav.whatido': 'Чим я займаюся',
    'nav.portfolio': 'Портфоліо',
    'nav.investments': 'Інвестиції',
    'nav.ip': 'Інтелектуальна власність',
    'nav.insights': 'Інсайти та медіа',
    'nav.contact': 'Контакти',
    'about.eyebrow': 'Про мене',
    'about.photoAlt': 'Вероніка сидить у жовтому кріслі з високою спинкою в бібліотеці',
    'about.title': 'Бізнес та інвестиційний портфель у сферах приватного капіталу, технологій, реальних активів <em>та&nbsp;інтелектуальної власності</em>',
    'about.bio': '[Коротка біографія та професійний досвід: два-три речення від клієнта]',
    'stats.text': '[Опис показника від клієнта]',
    'ventures.title': 'Глобальні бізнеси <br>та екосистеми',
    'ventures.list': 'Бренди',
    'ventures.prev': 'Попередній бренд',
    'ventures.next': 'Наступний бренд',
  };

  const root = document.documentElement;
  const textEls = [...document.querySelectorAll('[data-i18n]')];
  const attrEls = [...document.querySelectorAll('[data-i18n-attr]')];
  const EN = {
    'doc.title': document.title,
  };
  textEls.forEach((el) => { EN[el.dataset.i18n] = el.innerHTML; });
  attrEls.forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      EN[key] = el.getAttribute(attr);
    }
  });

  let current = 'en';
  const t = (key) => (current === 'uk' && key in UK ? UK[key] : EN[key]);

  function apply(lang, { silent = false } = {}) {
    current = lang === 'uk' ? 'uk' : 'en';
    root.lang = current;
    document.title = t('doc.title');
    textEls.forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    attrEls.forEach((el) => {
      for (const pair of el.dataset.i18nAttr.split(';')) {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr, t(key));
      }
    });
    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === current));
    });
    try { localStorage.setItem('lang', current); } catch (e) { /* приватный режим */ }
    if (!silent) window.dispatchEvent(new CustomEvent('site:lang', { detail: { lang: current } }));
  }

  window.siteI18n = { get lang() { return current; }, t };

  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) { /* приватный режим */ }
  const initial = fromUrl || saved || 'en';
  if (initial === 'uk') apply('uk', { silent: true });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang]');
    if (!btn || btn.dataset.lang === current) return;
    apply(btn.dataset.lang);
  });
})();
