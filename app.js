// ==========================================
// 1. НАСТРОЙКИ SUPABASE (ВАШИ КЛЮЧИ)
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';

// Инициализация клиента Supabase
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Ваш ник в Telegram для кнопки (БЕЗ собаки @)
const TELEGRAM_USERNAME = 'Major4ik2024';

// ==========================================
// 2. СЛОВАРИ ПЕРЕВОДОВ (i18n)
// ==========================================
const translations = {
  en: {
    "bar.mode": "Theme:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.directions": "Directions",
    "nav.process": "Process",
    "nav.order": "Connect",
    "nav.cta": "Pick hardware",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Cold calculation and <span>maximum</span> power without overpaying",
    "hero.subtitle": "Direct selection of custom PCs, laptops and smartphones for your tasks and budget. We cut marketing noise, overheating and overpaying for logos.",
    "hero.cta1": "Start selection",
    "hero.cta2": "Selection modules",
    "stats.calc": "Cold calculation",
    "stats.calcSub": "Tests and compatibility",
    "stats.noOverpay": "No overpaying",
    "stats.noOverpaySub": "Only real FPS and efficiency",
    "directions.title": "Selection modules",
    "directions.subtitle": "We pick proven hardware in any class — from pocket devices to heavy builds.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Custom PCs",
    "card1.desc": "Balanced builds for gaming, rendering, neural networks and streaming with cold and quiet cooling.",
    "card1.li1": "Selection of all components",
    "card1.li2": "Temperature and VRM control",
    "card1.li3": "Current price guidance",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Laptops",
    "card2.desc": "We find models without overheating and dim screens — for code, editing, study and mobile work.",
    "card2.li1": "Real battery life and noise",
    "card2.li2": "Matrix and TDP limit checks",
    "card2.li3": "Filtering out bad revisions",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Smartphones",
    "card3.desc": "We pick the best devices by chipsets, cameras and screens strictly within your budget.",
    "card3.li1": "Comparison of current models",
    "card3.li2": "Battery and screen analysis",
    "card3.li3": "Memory version recommendations",
    "process.title": "Work protocol",
    "process.subtitle": "Three quick steps from your task to a ready specification.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Tasks and budget",
    "step1.desc": "You specify which games, software or daily scenarios the device is for and a comfortable budget.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Analysis and tests",
    "step2.desc": "We run the market through filters of tests, cooling and reliability, selecting 2–3 optimal options.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Ready config",
    "step3.desc": "You get a clear breakdown with arguments why this configuration will squeeze the maximum out of the budget.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Connect to selection",
    "form.subtitle": "Choose the device type, specify your budget and contact — we'll prepare a configuration and get in touch.",
    "form.select": "Choose device type",
    "form.optPC": "Desktop PC / Build",
    "form.optLaptop": "Laptop",
    "form.optPhone": "Smartphone",
    "form.optCombo": "Complete setup",
    "form.submit": "Send request to KRYO-JAX",
    "form.err.contact": "Please provide at least Email or Telegram.",
    "form.ok": "Request sent! We will contact you shortly.",
    "form.err.db": "Error sending request. Please try again.",
    "form.tgBtn": "Duplicate in Telegram",
    "form.tgSub": "Click to open chat with a ready message",
    "form.shareBtn": "🔗 Share with a friend",
    "form.shareOk": "Link copied to clipboard!",
    "form.err.budget": "Please enter a valid amount (€1 - €200,000).",
    "footer.copyright": "© 2026 KRYO-JAX. Engineering hardware selection."
  },
  nl: {
    "bar.mode": "Thema:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.directions": "Richtingen",
    "nav.process": "Werkwijze",
    "nav.order": "Contact",
    "nav.cta": "Hardware kiezen",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen",
    "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones voor jouw taken en budget. We snijden marketingruis, oververhitting en meerprijzen voor logo's weg.",
    "hero.cta1": "Start selectie",
    "hero.cta2": "Selectiemodules",
    "stats.calc": "Koude berekening",
    "stats.calcSub": "Tests en compatibiliteit",
    "stats.noOverpay": "Zonder overbetaling",
    "stats.noOverpaySub": "Alleen echte FPS en efficiëntie",
    "directions.title": "Selectiemodules",
    "directions.subtitle": "We kiezen bewezen hardware in elke klasse — van zakapparaten tot zware builds.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Custom pc's",
    "card1.desc": "Gebalanceerde builds voor gaming, renderen, neurale netwerken en streaming met koude en stille koeling.",
    "card1.li1": "Selectie van alle componenten",
    "card1.li2": "Controle van temperaturen en VRM",
    "card1.li3": "Richtprijzen voor actuele prijzen",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Laptops",
    "card2.desc": "We vinden modellen zonder oververhitting en dimme schermen — voor code, montage, studie en mobiel werk.",
    "card2.li1": "Echte autonomie en geluid",
    "card2.li2": "Controle van matrices en TDP-limieten",
    "card2.li3": "Slechte revisies eruit filteren",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Smartphones",
    "card3.desc": "We kiezen de beste toestellen op basis van chipsets, camera's en schermen strikt binnen jouw budget.",
    "card3.li1": "Vergelijking van actuele modellen",
    "card3.li2": "Analyse van autonomie en schermen",
    "card3.li3": "Aanbevelingen voor geheugenversies",
    "process.title": "Werkprotocol",
    "process.subtitle": "Drie snelle stappen van jouw taak naar een kant-en-klare specificatie.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Taken en budget",
    "step1.desc": "Je geeft aan voor welke games, software of dagelijkse scenario's het toestel is en een comfortabel budget.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Analyse en tests",
    "step2.desc": "We halen de markt door filters van tests, koeling en betrouwbaarheid en selecteren 2–3 optimale opties.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Kant-en-klare config",
    "step3.desc": "Je krijgt een duidelijke uitleg met argumenten waarom deze configuratie het maximum uit het budget haalt.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Aansluiten bij selectie",
    "form.subtitle": "Kies het type toestel, geef je budget en contact op — we bereiden een configuratie voor en nemen contact op.",
    "form.select": "Kies type toestel",
    "form.optPC": "Desktop pc / Build",
    "form.optLaptop": "Laptop",
    "form.optPhone": "Smartphone",
    "form.optCombo": "Complete setup",
    "form.submit": "Verstuur aanvraag naar KRYO-JAX",
    "form.err.contact": "Geef minimaal een E-mail of Telegram op.",
    "form.ok": "Aanvraag verzonden! We nemen snel contact met je op.",
    "form.err.db": "Fout bij verzenden. Probeer het opnieuw.",
    "form.tgBtn": "Дублировать в Telegram",
    "form.tgSub": "Klik om de chat te openen met een kant-en-klaar bericht",
    "form.shareBtn": "🔗 Deel met een vriend",
    "form.shareOk": "Link gekopieerd naar klembord!",
    "form.err.budget": "Voer een geldig bedrag in (€1 - €200.000).",
    "footer.copyright": "© 2026 KRYO-JAX. Ingenieursselectie van hardware."
  },
  ru: {
    "bar.mode": "Режим:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.directions": "Направления",
    "nav.process": "Алгоритм",
    "nav.order": "Подключиться",
    "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет. Отсекаем маркетинговый шум, перегрев и переплаты за шильдики.",
    "hero.cta1": "Запустить подбор",
    "hero.cta2": "Модули подбора",
    "stats.calc": "Холодный расчёт",
    "stats.calcSub": "Тесты и совместимость",
    "stats.noOverpay": "Без переплат",
    "stats.noOverpaySub": "Только реальный FPS и КПД",
    "directions.title": "Модули подбора",
    "directions.subtitle": "Отбираем проверенное железо в любом классе — от карманных девайсов до тяжелых сборок.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Кастомные ПК",
    "card1.desc": "Сбалансированные сборки для игр, рендера, нейросетей и стриминга с холодным и тихим охлаждением.",
    "card1.li1": "Подбор всех комплектующих",
    "card1.li2": "Контроль температур и VRM",
    "card1.li3": "Ориентиры по актуальным ценам",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Ноутбуки",
    "card2.desc": "Находим модели без перегрева и тусклых экранов — для кода, монтажа, учебы и мобильной работы.",
    "card2.li1": "Реальная автономность и шум",
    "card2.li2": "Проверка матриц и лимитов TDP",
    "card2.li3": "Отсев неудачных ревизий",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Смартфоны",
    "card3.desc": "Подбираем лучшие аппараты по чипсетам, камерам и экранам строго в рамках твоего бюджета.",
    "card3.li1": "Сравнение актуальных моделей",
    "card3.li2": "Анализ автономности и экранов",
    "card3.li3": "Рекомендации по версиям памяти",
    "process.title": "Протокол работы",
    "process.subtitle": "Три быстрых шага от твоей задачи до готовой спецификации.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Задачи и бюджет",
    "step1.desc": "Указываешь, под какие игры, софт или повседневные сценарии нужен девайс и комфортный бюджет.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Анализ и тесты",
    "step2.desc": "Прогоняем рынок через фильтры тестов, охлаждения и надежности, отбирая 2–3 оптимальных варианта.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Готовый конфиг",
    "step3.desc": "Получаешь четкий разбор с аргументами, почему именно эта конфигурация выжмет максимум из бюджета.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Подключиться к подбору",
    "form.subtitle": "Выбери тип устройства, укажи бюджет и свой контакт — подготовим конфигурацию и свяжемся с тобой.",
    "form.select": "Выбери тип устройства",
    "form.optPC": "Стационарный ПК / Сборка",
    "form.optLaptop": "Ноутбук",
    "form.optPhone": "Смартфон",
    "form.optCombo": "Комплексный сетап",
    "form.submit": "Отправить запрос в KRYO-JAX",
    "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.ok": "Заявка отправлена! Мы свяжемся с вами.",
    "form.err.db": "Ошибка отправки. Попробуйте еще раз.",
    "form.tgBtn": "Продублировать в Telegram",
    "form.tgSub": "Нажмите, чтобы открыть чат с готовым сообщением",
    "form.shareBtn": "🔗 Поделиться с другом",
    "form.shareOk": "Ссылка скопирована в буфер обмена!",
    "form.err.budget": "Укажите реальную сумму (от €1 до €200 000).",
    "footer.copyright": "© 2026 KRYO-JAX. Инженерный подбор техники."
  }
};

// ==========================================
// 3. ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ЯЗЫКОВ (i18n)
// ==========================================
function setLang(lang) {
  localStorage.setItem('kryojax_lang', lang);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (translations[lang] && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) {
      el.placeholder = translations[lang][key];
    }
  });

  document.documentElement.lang = lang;

  ['en', 'nl', 'ru'].forEach(l => {
    const btn = document.getElementById('lang-' + l);
    if (btn) btn.classList.toggle('active', l === lang);
  });

  const formMsg = document.getElementById('formMsg');
  if (formMsg) {
    formMsg.textContent = '';
    formMsg.className = 'form-msg';
  }
}

// ==========================================
// 4. ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ТЕМ
// ==========================================
function setTheme(mode) {
  if (mode === 'overclock') {
    document.body.classList.add('theme-overclock');
  } else {
    document.body.classList.remove('theme-overclock');
  }
  
  localStorage.setItem('kryojax_theme', mode);

  const btnKryo = document.getElementById('mode-kryo');
  const btnOver = document.getElementById('mode-overclock');
  if (btnKryo && btnOver) {
    btnKryo.classList.toggle('active', mode === 'kryo');
    btnOver.classList.toggle('active', mode === 'overclock');
  }
}

// ==========================================
// 5. ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('kryojax_lang') || 'nl';
  setLang(savedLang);

  const savedTheme = localStorage.getItem('kryojax_theme') || 'kryo';
  setTheme(savedTheme);

  const form = document.getElementById('leadForm');
  const formMsg = document.getElementById('formMsg');
  const successBlock = document.getElementById('successBlock');
  const tgLink = document.getElementById('tgLink');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnSpinner = document.getElementById('btnSpinner');
  const shareBtn = document.getElementById('shareBtn');

  // 4. Восстановление черновика
  const savedDraft = localStorage.getItem('kryojax_draft');
  if (savedDraft && form) {
    const draft = JSON.parse(savedDraft);
    if (draft.category) document.getElementById('categorySelect').value = draft.category;
    if (draft.budget) document.getElementById('budgetInput').value = draft.budget;
    if (draft.tasks) document.getElementById('tasksInput').value = draft.tasks;
    if (draft.email) document.getElementById('emailInput').value = draft.email;
    if (draft.telegram) document.getElementById('telegramInput').value = draft.telegram;
  }

  // Сохранение черновика при вводе
  if (form) {
    form.addEventListener('input', () => {
      const draft = {
        category: document.getElementById('categorySelect').value,
        budget: document.getElementById('budgetInput').value,
        tasks: document.getElementById('tasksInput').value,
        email: document.getElementById('emailInput').value,
        telegram: document.getElementById('telegramInput').value
      };
      localStorage.setItem('kryojax_draft', JSON.stringify(draft));
    });
  }

  // 5. Кнопка "Поделиться"
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const currentLang = localStorage.getItem('kryojax_lang') || 'nl';
      const shareData = {
        title: 'KRYO-JAX — Hardware Selection',
        text: 'Kies de juiste hardware met KRYO-JAX!',
        url: window.location.href
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (err) {
          console.log('Share canceled');
        }
      } else {
        // Fallback: копирование ссылки
        navigator.clipboard.writeText(window.location.href).then(() => {
          const originalText = shareBtn.textContent;
          shareBtn.textContent = translations[currentLang]['form.shareOk'];
          setTimeout(() => {
            shareBtn.textContent = translations[currentLang]['form.shareBtn'];
          }, 2500);
        });
      }
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const currentLang = localStorage.getItem('kryojax_lang') || 'nl';

      // 3. Защита от спама (Honeypot)
      const honeypot = document.getElementById('websiteInput').value;
      if (honeypot) {
        // Если бот заполнил скрытое поле — тихо "успешно" завершаем
        formMsg.textContent = translations[currentLang]['form.ok'];
        formMsg.className = 'form-msg ok';
        return;
      }

      const category = document.getElementById('categorySelect').value;
      let budget = document.getElementById('budgetInput').value.trim();
      const tasks = document.getElementById('tasksInput').value.trim();
      let email = document.getElementById('emailInput').value.trim();
      let telegram = document.getElementById('telegramInput').value.trim();

      // 1. Валидация бюджета (от 1 до 200 000)
      const budgetNum = parseFloat(budget.replace(/[^0-9.,]/g, '').replace(',', '.'));
      if (isNaN(budgetNum) || budgetNum < 1 || budgetNum > 200000) {
        formMsg.textContent = translations[currentLang]['form.err.budget'];
        formMsg.className = 'form-msg err';
        return;
      }

      if (!category || !budget) {
        formMsg.textContent = currentLang === 'ru' ? 'Выберите тип и укажите бюджет.' : 
                              currentLang === 'nl' ? 'Kies type en budget.' : 'Choose type and budget.';
        formMsg.className = 'form-msg err';
        return;
      }

      if (!email && !telegram) {
        formMsg.textContent = translations[currentLang]['form.err.contact'];
        formMsg.className = 'form-msg err';
        return;
      }

      // 2. Умная маска Telegram
      if (telegram) {
        if (telegram.includes('t.me/')) {
          telegram = '@' + telegram.split('t.me/')[1].split('/')[0].split('?')[0];
        } else if (!telegram.startsWith('@')) {
          telegram = '@' + telegram;
        }
      }

      submitBtn.disabled = true;
      btnText.style.display = 'none';
      btnSpinner.style.display = 'inline-block';
      formMsg.textContent = '';
      formMsg.className = 'form-msg';
      successBlock.style.display = 'none';

      try {
        const { data, error } = await supabaseClient
          .from('leads')
          .insert([
            {
              category: category,
              answers: { budget: budget, tasks: tasks },
              email: email || null,
              telegram: telegram || null
            }
          ]);

        if (error) throw error;

        formMsg.textContent = translations[currentLang]['form.ok'];
        formMsg.className = 'form-msg ok';

        // Формирование текста для Telegram
        const tgMessage = `Привет! Заявка с сайта KRYO-JAX.\n\n` +
                          `Устройство: ${category}\n` +
                          `Бюджет: ${budget}\n` +
                          (tasks ? `Задачи: ${tasks}\n` : '') +
                          (email ? `Email: ${email}\n` : '') +
                          (telegram ? `Telegram: ${telegram}` : '');

        const encodedMsg = encodeURIComponent(tgMessage);
        tgLink.href = `https://t.me/${TELEGRAM_USERNAME}?text=${encodedMsg}`;

        successBlock.style.display = 'block';
        
        // Очищаем черновик после успешной отправки
        localStorage.removeItem('kryojax_draft');
        
        setTimeout(() => {
          form.reset();
        }, 5000);

      } catch (error) {
        console.error('Supabase error:', error);
        formMsg.textContent = translations[currentLang]['form.err.db'];
        formMsg.className = 'form-msg err';
      } finally {
        submitBtn.disabled = false;
        btnText.style.display = 'inline-block';
        btnSpinner.style.display = 'none';
      }
    });
  }
});
