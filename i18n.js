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
    'nav.ip': 'Знання',
    'nav.insights': 'Інсайти та медіа',
    'nav.contact': 'Контакти',
    'about.eyebrow': 'Про мене',
    'about.photoAlt': 'Вероніка сидить на терасі біля вогню',
    'about.title': 'Бізнес та інвестиційний портфель у сферах приватного капіталу, технологій, реальних активів <em>та&nbsp;інтелектуальної власності</em>',
    'about.bio': '[Коротка біографія та професійний досвід: два-три речення від клієнта]',
    'stats.text': '[Опис показника від клієнта]',
    'ventures.title': 'Глобальні бізнеси <br>та екосистеми',
    'invest.eyebrow': 'Інвестиції',
    'invest.title': 'Стратегічні інвестиційні проєкти',
    'invest.lead': 'Приватний капітал • Індустрія • Інфраструктура • Реальні активи',
    'invest.status': 'Стратегічний інвестиційний проєкт',
    'invest.more': 'Дізнатися деталі',
    'invest.cta': 'Інвестувати в проєкт',
    'form.eyebrow': 'Інвестувати',
    'form.title': 'Бажаєте інвестувати в один із проєктів?',
    'form.text': 'Залиште заявку — ми зв’яжемося з вами й розповімо про деталі, умови та наступні кроки.',
    'form.name': 'Ім’я',
    'form.email': 'Email',
    'form.phone': 'Номер телефону',
    'form.project': 'Проєкт',
    'form.choose': 'Оберіть проєкт',
    'form.undecided': 'Ще не визначився',
    'form.ticket': 'Запланована сума',
    'form.message': 'Повідомлення',
    'form.consent': 'Я погоджуюся на обробку персональних даних для розгляду заявки.',
    'form.submit': 'Надіслати заявку',
    'form.note': 'Інформація на сайті має ознайомчий характер і не є офертою чи пропозицією інвестувати. Статуси та умови проєктів підтверджуються індивідуально.',
    'ip.eyebrow': 'Знання',
    'sector.cap': 'Капітал і технології',
    'sector.real': 'Реальні активи та індустрія',
    'sector.health': 'Здоров’я та освіта',
    'sector.lux': 'Люкс, мистецтво та мода',
    'sector.media': 'Медіа та події',
    'pf.count': '22 компанії та бренди',
    'pf.title': 'Компанії та бренди',
    'pf.lead': 'Компанії • Бренди • Капітал • Інновації • Реальні активи',
    'pf.brands': 'брендів',
    'acc.close': 'Згорнути',
    'pf.titleTl': 'Шлях',
    'pf.leadTl': 'Від першої компанії до глобальної екосистеми — 22 компанії та бренди в порядку заснування.',
    'hub.kicker': 'Точка входу',
    'hub.text': 'У кожен проєкт на цій сторінці можна інвестувати через GIIG Fund. Одна угода, один контакт, доступ до всього портфеля — фонди, реальні активи, індустрія та інфраструктура.',
    'hub.f1': 'Проєкти',
    'hub.f2': 'Сфери',
    'hub.f3': 'Країни',
    'hub.cta': 'Інвестувати через GIIG',
    'hub.via': 'Через GIIG Fund можна інвестувати в',
    'hub.funds': 'Фонди',
    'br.funds': 'Фонди',
    'br.hosp': 'Гостинність і лайфстайл',
    'br.estate': 'Нерухомість і девелопмент',
    'br.infra': 'Індустрія, енергетика та інфраструктура',
    'hub.projects': 'Проєкти',
    'foot.tag': 'Підприємиця, інвесторка та засновниця глобальної екосистеми бізнесів.',
    'foot.cta': 'Зв’язатися',
    'foot.nav': 'Навігація',
    'foot.contact': 'Контакти',
    'foot.follow': 'Соцмережі',
    'foot.privacy': 'Політика конфіденційності',
    'foot.up': 'Нагору',
    'ip.r1': 'Медіа,',
    'ip.r2': 'Наставництво',
    'ip.r3': 'та <em>Книга</em>',
    'ip.rAria': 'Медіа, наставництво та книга',
    'ip.big1': 'Навчання —',
    'ip.big2': 'з Веронікою',
    'ip.lead': 'Наставництво • Медіа • Книга',
    'ip.m.kind': 'Наставництво',
    'ip.m.title': 'Особисте наставництво',
    'ip.m.1': 'Індивідуальні сесії',
    'ip.m.2': 'Стратегія для бізнесу, капіталу та життя',
    'ip.m.3': 'Підтримка між сесіями',
    'ip.m.cta': 'Подати заявку',
    'ip.c.kind': 'Медіа',
    'ip.c.title': 'Закритий медіаканал',
    'ip.c.1': 'Інсайти про бізнес і капітал',
    'ip.c.2': 'Анонси подій і проєктів',
    'ip.c.3': 'Матеріали раніше за всіх',
    'ip.b.kind': 'Книга',
    'ip.b.title': 'Книга',
    'ip.b.1': 'Друковане та цифрове видання',
    'ip.b.2': 'Авторська методологія та кейси',
    'ip.b.3': 'Підписані примірники на запит',
    'ip.b.cta': 'Купити книгу',
    'ip.c.cta': 'Підписатися',
    'ip.c.pv': 'Відео · Випуск 12',
    'ip.c.pp': 'Пост у Telegram',
    'ip.c.pc': 'Відеоповідомлення · 0:42',
    'dlg.close': 'Закрити',
    'm.title': 'Заявка на наставництво',
    'm.text': 'Чотири короткі кроки. Ми прочитаємо заявку й зв’яжемося з вами, щоб домовитися про знайомчий дзвінок.',
    'm.steps': 'Кроки',
    'm.s1': 'Про вас',
    'm.s2': 'Ваш бізнес',
    'm.s3': 'Цілі',
    'm.s4': 'Формат',
    'm.city': 'Місто / країна',
    'm.role': 'Ваша роль',
    'm.r1': 'Засновник', 'm.r2': 'Власник бізнесу', 'm.r3': 'Керівник', 'm.r4': 'Інвестор', 'm.r5': 'Інше',
    'm.stage': 'Етап бізнесу',
    'm.st1': 'Ідея', 'm.st2': 'Старт', 'm.st3': 'Зростання', 'm.st4': 'Сталий бізнес',
    'm.industry': 'Галузь',
    'm.focus': 'На чому зосередитися',
    'm.f1': 'Стратегія бізнесу', 'm.f2': 'Капітал та інвестиції', 'm.f3': 'Лідерство', 'm.f4': 'Особистий розвиток', 'm.f5': 'Баланс життя',
    'm.goal': 'Чого ви хочете досягти?',
    'm.format': 'Формат',
    'm.fo1': 'Онлайн', 'm.fo2': 'Особисто', 'm.fo3': 'Обидва',
    'm.freq': 'Як часто',
    'm.fr1': 'Щотижня', 'm.fr2': 'Двічі на місяць', 'm.fr3': 'Щомісяця',
    'm.start': 'Коли почати',
    'm.sa1': 'Якнайшвидше', 'm.sa2': 'Протягом місяця', 'm.sa3': 'Пізніше',
    'm.back': 'Назад',
    'm.next': 'Далі',
    'm.send': 'Надіслати заявку',
    'c.text': 'Напишіть нам про співпрацю, медіа чи будь-яке інше питання — відповімо протягом кількох робочих днів.',
    'c.topic': 'Тема',
    'c.t1': 'Інвестиції', 'c.t2': 'Наставництво', 'c.t3': 'Медіа та преса', 'c.t4': 'Партнерство', 'c.t5': 'Інше',
    'form.send': 'Надіслати повідомлення',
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
