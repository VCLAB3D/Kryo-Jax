// ==========================================
// 1. НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const TELEGRAM_USERNAME = 'Major4ik2024';
let isSubmitting = false;
let allLeads = [];

// ==========================================
// 2. СЛОВАРИ ПЕРЕВОДОВ (i18n)
// ==========================================
const translations = {
  en: {
    "bar.mode": "Theme:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.online": "Online",
    "nav.cta": "Pick hardware",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Cold calculation and <span>maximum</span> power without overpaying",
    "hero.subtitle": "Direct selection of custom PCs, laptops and smartphones for your tasks and budget.",
    "hero.cta1": "Start selection",
    "hero.cta2": "Selection modules",
    "stats.calc": "Cold calculation",
    "stats.calcSub": "Tests and compatibility",
    "stats.noOverpay": "No overpaying",
    "stats.noOverpaySub": "Only real FPS and efficiency",
    "directions.title": "Selection modules",
    "directions.subtitle": "We pick proven hardware in any class.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Custom PCs",
    "card1.desc": "Balanced builds for gaming, rendering, neural networks and streaming.",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Laptops",
    "card2.desc": "We find models without overheating and dim screens.",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Smartphones",
    "card3.desc": "We pick the best devices by chipsets, cameras and screens.",
    "process.title": "Work protocol",
    "process.subtitle": "Three quick steps from your task to a ready specification.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Tasks and budget",
    "step1.desc": "You specify which games, software or daily scenarios the device is for.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Analysis and tests",
    "step2.desc": "We run the market through filters of tests, cooling and reliability.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Ready config",
    "step3.desc": "You get a clear breakdown with arguments why this configuration is optimal.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Connect to selection",
    "form.subtitle": "Choose the device type, specify your budget and contact — we'll prepare a configuration.",
    "form.select": "Choose device type",
    "form.optPC": "Desktop PC / Build",
    "form.optLaptop": "Laptop",
    "form.optPhone": "Smartphone",
    "form.optCombo": "Complete setup",
    "form.budgetSelect": "Choose your budget",
    "form.budget.100_300": "€100 – €300",
    "form.budget.300_500": "€300 – €500",
    "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200",
    "form.budget.1200_2000": "€1 200 – €2 000",
    "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000",
    "form.budget.10000_50000": "€10 000 – €50 000",
    "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Custom amount (enter manually)",
    "form.customBudgetPlaceholder": "Enter amount in € (up to 200,000)",
    "form.submit": "Send request",
    "form.err.contact": "Please provide at least Email or Telegram.",
    "form.err.select": "Please choose device type and budget.",
    "form.err.customBudget": "Please enter a valid amount (€1 - €200,000).",
    "form.ok": "Request sent! We will contact you shortly.",
    "form.err.db": "Error sending request. Please try again.",
    "form.tgBtn": "Duplicate in Telegram",
    "form.tgSub": "Click to open chat with a ready message",
    "form.shareBtn": "🔗 Share with a friend",
    "form.shareOk": "Link copied to clipboard!",
    "footer.copyright": "© 2026 KRYO-JAX. Engineering hardware selection."
  },
  nl: {
    "bar.mode": "Thema:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.online": "Online",
    "nav.cta": "Hardware kiezen",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen",
    "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones voor jouw taken en budget.",
    "hero.cta1": "Start selectie",
    "hero.cta2": "Selectiemodules",
    "stats.calc": "Koude berekening",
    "stats.calcSub": "Tests en compatibiliteit",
    "stats.noOverpay": "Zonder overbetaling",
    "stats.noOverpaySub": "Alleen echte FPS en efficiëntie",
    "directions.title": "Selectiemodules",
    "directions.subtitle": "We kiezen bewezen hardware in elke klasse.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Custom pc's",
    "card1.desc": "Gebalanceerde builds voor gaming, renderen, neurale netwerken en streaming.",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Laptops",
    "card2.desc": "We vinden modellen zonder oververhitting en dimme schermen.",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Smartphones",
    "card3.desc": "We kiezen de beste toestellen op basis van chipsets, camera's en schermen.",
    "process.title": "Werkprotocol",
    "process.subtitle": "Drie snelle stappen van jouw taak naar een kant-en-klare specificatie.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Taken en budget",
    "step1.desc": "Je geeft aan voor welke games, software of dagelijkse scenario's het toestel is.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Analyse en tests",
    "step2.desc": "We halen de markt door filters van tests, koeling en betrouwbaarheid.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Kant-en-klare config",
    "step3.desc": "Je krijgt een duidelijke uitleg met argumenten waarom deze configuratie optimaal is.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Aansluiten bij selectie",
    "form.subtitle": "Kies het type toestel, geef je budget en contact op — we bereiden een configuratie voor.",
    "form.select": "Kies type toestel",
    "form.optPC": "Desktop pc / Build",
    "form.optLaptop": "Laptop",
    "form.optPhone": "Smartphone",
    "form.optCombo": "Complete setup",
    "form.budgetSelect": "Kies je budget",
    "form.budget.100_300": "€100 – €300",
    "form.budget.300_500": "€300 – €500",
    "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200",
    "form.budget.1200_2000": "€1 200 – €2 000",
    "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000",
    "form.budget.10000_50000": "€10 000 – €50 000",
    "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Eigen bedrag (handmatig invoeren)",
    "form.customBudgetPlaceholder": "Voer bedrag in € in (tot 200.000)",
    "form.submit": "Verstuur aanvraag",
    "form.err.contact": "Geef minimaal een E-mail of Telegram op.",
    "form.err.select": "Kies een type toestel en budget.",
    "form.err.customBudget": "Voer een geldig bedrag in (€1 - €200.000).",
    "form.ok": "Aanvraag verzonden! We nemen snel contact met je op.",
    "form.err.db": "Fout bij verzenden. Probeer het opnieuw.",
    "form.tgBtn": "Дублировать в Telegram",
    "form.tgSub": "Klik om de chat te openen met een kant-en-klaar bericht",
    "form.shareBtn": "🔗 Deel met een vriend",
    "form.shareOk": "Link gekopieerd naar klembord!",
    "footer.copyright": "© 2026 KRYO-JAX. Ingenieursselectie van hardware."
  },
  ru: {
    "bar.mode": "Режим:",
    "bar.kryo": "Kryo Ice ❄️",
    "bar.overclock": "Overclock ⚡",
    "nav.online": "Онлайн",
    "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет.",
    "hero.cta1": "Запустить подбор",
    "hero.cta2": "Модули подбора",
    "stats.calc": "Холодный расчёт",
    "stats.calcSub": "Тесты и совместимость",
    "stats.noOverpay": "Без переплат",
    "stats.noOverpaySub": "Только реальный FPS и КПД",
    "directions.title": "Модули подбора",
    "directions.subtitle": "Отбираем проверенное железо в любом классе.",
    "card1.tag": "// 01. HEAVY RIGS",
    "card1.title": "Кастомные ПК",
    "card1.desc": "Сбалансированные сборки для игр, рендера, нейросетей и стриминга.",
    "card2.tag": "// 02. CYBER DECKS",
    "card2.title": "Ноутбуки",
    "card2.desc": "Находим модели без перегрева и тусклых экранов.",
    "card3.tag": "// 03. POCKET CHROME",
    "card3.title": "Смартфоны",
    "card3.desc": "Подбираем лучшие аппараты по чипсетам, камерам и экранам.",
    "process.title": "Протокол работы",
    "process.subtitle": "Три быстрых шага от твоей задачи до готовой спецификации.",
    "step1.num": "[ 01 // INPUT ]",
    "step1.title": "Задачи и бюджет",
    "step1.desc": "Указываешь, под какие игры, софт или повседневные сценарии нужен девайс.",
    "step2.num": "[ 02 // SCAN ]",
    "step2.title": "Анализ и тесты",
    "step2.desc": "Прогоняем рынок через фильтры тестов, охлаждения и надежности.",
    "step3.num": "[ 03 // OUTPUT ]",
    "step3.title": "Готовый конфиг",
    "step3.desc": "Получаешь четкий разбор с аргументами, почему эта конфигурация оптимальна.",
    "form.kicker": "JACK IN // REQUEST",
    "form.title": "Подключиться к подбору",
    "form.subtitle": "Выбери тип устройства, укажи бюджет и свой контакт — подготовим конфигурацию.",
    "form.select": "Выбери тип устройства",
    "form.optPC": "Стационарный ПК / Сборка",
    "form.optLaptop": "Ноутбук",
    "form.optPhone": "Смартфон",
    "form.optCombo": "Комплексный сетап",
    "form.budgetSelect": "Выберите бюджет",
    "form.budget.100_300": "€100 – €300",
    "form.budget.300_500": "€300 – €500",
    "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200",
    "form.budget.1200_2000": "€1 200 – €2 000",
    "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000",
    "form.budget.10000_50000": "€10 000 – €50 000",
    "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Своя сумма (ввести вручную)",
    "form.customBudgetPlaceholder": "Введите сумму в € (до 200 000)",
    "form.submit": "Отправить запрос",
    "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.err.select": "Выберите тип устройства и бюджет.",
    "form.err.customBudget": "Укажите реальную сумму (от €1 до €200 000).",
    "form.ok": "Заявка отправлена! Мы свяжемся с вами.",
    "form.err.db": "Ошибка отправки. Попробуйте еще раз.",
    "form.tgBtn": "Продублировать в Telegram",
    "form.tgSub": "Нажмите, чтобы открыть чат с готовым сообщением",
    "form.shareBtn": "🔗 Поделиться с другом",
    "form.shareOk": "Ссылка скопирована в буфер обмена!",
    "footer.copyright": "© 2026 KRYO-JAX. Инженерный подбор техники."
  }
};

// ==========================================
// 3. ПЕРЕКЛЮЧЕНИЕ ЯЗЫКОВ И ТЕМ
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
// 4. ОСНОВНАЯ ЛОГИКА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('kryojax_lang') || 'nl';
  setLang(savedLang);

  const savedTheme = localStorage.getItem('kryojax_theme') || 'kryo';
  setTheme(savedTheme);

  // --- ЛОГИКА ФОРМЫ ---
  const form = document.getElementById('leadForm');
  const formMsg = document.getElementById('formMsg');
  const successBlock = document.getElementById('successBlock');
  const tgLink = document.getElementById('tgLink');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnSpinner = document.getElementById('btnSpinner');
  const shareBtn = document.getElementById('shareBtn');
  const resetBtn = document.getElementById('resetBtn');
  const budgetSelect = document.getElementById('budgetInput');
  const customBudgetInput = document.getElementById('customBudgetInput');

  budgetSelect.addEventListener('change', () => {
    if (budgetSelect.value === 'custom') {
      customBudgetInput.style.display = 'block';
      customBudgetInput.required = true;
      customBudgetInput.focus();
    } else {
      customBudgetInput.style.display = 'none';
      customBudgetInput.required = false;
      customBudgetInput.value = '';
    }
  });

  const savedDraft = localStorage.getItem('kryojax_draft');
  if (savedDraft && form) {
    const draft = JSON.parse(savedDraft);
    if (draft.category) document.getElementById('categorySelect').value = draft.category;
    if (draft.budget) {
      budgetSelect.value = draft.budget;
      if (draft.budget === 'custom') {
        customBudgetInput.style.display = 'block';
        if (draft.customBudget) customBudgetInput.value = draft.customBudget;
      }
    }
    if (draft.tasks) document.getElementById('tasksInput').value = draft.tasks;
    if (draft.email) document.getElementById('emailInput').value = draft.email;
    if (draft.telegram) document.getElementById('telegramInput').value = draft.telegram;
  }

  form.addEventListener('input', () => {
    const draft = {
      category: document.getElementById('categorySelect').value,
      budget: budgetSelect.value,
      customBudget: customBudgetInput.value,
      tasks: document.getElementById('tasksInput').value,
      email: document.getElementById('emailInput').value,
      telegram: document.getElementById('telegramInput').value
    };
    localStorage.setItem('kryojax_draft', JSON.stringify(draft));
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    customBudgetInput.style.display = 'none';
    customBudgetInput.required = false;
    localStorage.removeItem('kryojax_draft');
    formMsg.textContent = '';
    formMsg.className = 'form-msg';
    successBlock.style.display = 'none';
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const currentLang = localStorage.getItem('kryojax_lang') || 'nl';
      const shareData = {
        title: 'KRYO-JAX — Hardware Selection',
        text: 'Kies de juiste hardware met KRYO-JAX!',
        url: window.location.href
      };

      if (navigator.share) {
        try { await navigator.share(shareData); } catch (err) { console.log('Share canceled'); }
      } else {
        navigator.clipboard.writeText(window.location.href).then(() => {
          const originalText = shareBtn.textContent;
          shareBtn.textContent = translations[currentLang]['form.shareOk'];
          setTimeout(() => { shareBtn.textContent = translations[currentLang]['form.shareBtn']; }, 2500);
        });
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const currentLang = localStorage.getItem('kryojax_lang') || 'nl';
    const honeypot = document.getElementById('websiteInput').value;
    if (honeypot) {
      formMsg.textContent = translations[currentLang]['form.ok'];
      formMsg.className = 'form-msg ok';
      return;
    }

    const categoryEl = document.getElementById('categorySelect');
    const tasks = document.getElementById('tasksInput').value.trim();
    let email = document.getElementById('emailInput').value.trim();
    let telegram = document.getElementById('telegramInput').value.trim();
    const category = categoryEl.value;
    const budgetRaw = budgetSelect.value;
    let budgetText = '';
    let isValid = true;

    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    formMsg.textContent = '';
    formMsg.className = 'form-msg';

    if (!category) {
      categoryEl.classList.add('input-error');
      isValid = false;
    }

    if (!budgetRaw) {
      budgetSelect.classList.add('input-error');
      isValid = false;
    } else if (budgetRaw === 'custom') {
      const customVal = parseFloat(customBudgetInput.value);
      if (isNaN(customVal) || customVal < 1 || customVal > 200000) {
        customBudgetInput.classList.add('input-error');
        formMsg.textContent = translations[currentLang]['form.err.customBudget'];
        formMsg.className = 'form-msg err';
        return;
      }
      budgetText = `€${customVal}`;
    } else {
      budgetText = translations[currentLang][`form.budget.${budgetRaw}`] || budgetRaw;
    }

    if (!isValid) {
      formMsg.textContent = translations[currentLang]['form.err.select'];
      formMsg.className = 'form-msg err';
      return;
    }

    if (!email && !telegram) {
      formMsg.textContent = translations[currentLang]['form.err.contact'];
      formMsg.className = 'form-msg err';
      document.getElementById('emailInput').classList.add('input-error');
      document.getElementById('telegramInput').classList.add('input-error');
      return;
    }

    if (telegram) {
      if (telegram.includes('t.me/')) {
        telegram = '@' + telegram.split('t.me/')[1].split('/')[0].split('?')[0];
      } else if (!telegram.startsWith('@')) {
        telegram = '@' + telegram;
      }
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline-block';
    successBlock.style.display = 'none';

    try {
      const { data, error } = await supabaseClient
        .from('leads')
        .insert([
          {
            category: category,
            answers: { budget: budgetText, tasks: tasks },
            email: email || null,
            telegram: telegram || null
          }
        ]);

      if (error) throw error;

      formMsg.textContent = translations[currentLang]['form.ok'];
      formMsg.className = 'form-msg ok';

      const tgMessage = `Привет! Заявка с сайта KRYO-JAX.\n\n` +
                        `Устройство: ${translations[currentLang][`form.opt${category.charAt(0).toUpperCase() + category.slice(1)}`] || category}\n` +
                        `Бюджет: ${budgetText}\n` +
                        (tasks ? `Задачи: ${tasks}\n` : '') +
                        (email ? `Email: ${email}\n` : '') +
                        (telegram ? `Telegram: ${telegram}` : '');

      const encodedMsg = encodeURIComponent(tgMessage);
      tgLink.href = `https://t.me/${TELEGRAM_USERNAME}?text=${encodedMsg}`;

      successBlock.style.display = 'block';
      
      localStorage.removeItem('kryojax_draft');
      
      setTimeout(() => {
        form.reset();
        customBudgetInput.style.display = 'none';
        isSubmitting = false;
      }, 5000);

    } catch (error) {
      console.error('Supabase error:', error);
      formMsg.textContent = translations[currentLang]['form.err.db'];
      formMsg.className = 'form-msg err';
    } finally {
      submitBtn.disabled = false;
      btnText.style.display = 'inline-block';
      btnSpinner.style.display = 'none';
      if (!successBlock.style.display || successBlock.style.display === 'none') {
        isSubmitting = false;
      }
    }
  });

  // --- ЛОГИКА СКРЫТОЙ АДМИНКИ (ВХОД И РЕГИСТРАЦИЯ) ---
  const adminAuthForm = document.getElementById('adminAuthForm');
  const adminPanelModal = document.getElementById('adminPanelModal');
  let isRegisterMode = false;

  window.switchAuthTab = function(mode) {
    isRegisterMode = mode === 'register';
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const title = document.getElementById('authModalTitle');
    const btn = document.getElementById('adminAuthBtn');
    const msg = document.getElementById('adminLoginMsg');

    msg.textContent = '';
    msg.className = 'form-msg';

    if (isRegisterMode) {
      title.textContent = 'Регистрация';
      btn.textContent = 'Зарегистрироваться';
      tabRegister.style.borderBottomColor = 'var(--accent)';
      tabRegister.style.color = 'var(--accent)';
      tabLogin.style.borderBottomColor = 'transparent';
      tabLogin.style.color = 'var(--text-muted)';
    } else {
      title.textContent = 'Вход в админку';
      btn.textContent = 'Войти';
      tabLogin.style.borderBottomColor = 'var(--accent)';
      tabLogin.style.color = 'var(--accent)';
      tabRegister.style.borderBottomColor = 'transparent';
      tabRegister.style.color = 'var(--text-muted)';
    }
  };

  if (adminAuthForm) {
    adminAuthForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adminEmail').value;
      const password = document.getElementById('adminPassword').value;
      const btn = document.getElementById('adminAuthBtn');
      const msg = document.getElementById('adminLoginMsg');

      btn.disabled = true;
      msg.textContent = '';
      
      try {
        if (isRegisterMode) {
          btn.textContent = 'Регистрация...';
          const { data, error } = await supabaseClient.auth.signUp({ email, password });
          if (error) throw error;
          
          msg.textContent = 'Успешно! Теперь вы можете войти.';
          msg.className = 'form-msg ok';
          setTimeout(() => switchAuthTab('login'), 1500);
        } else {
          btn.textContent = 'Вход...';
          const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
          if (error) throw error;
          
          document.getElementById('loginModal').style.display = 'none';
          adminPanelModal.style.display = 'flex';
          loadAdminLeads();
        }
      } catch (error) {
        console.error(error);
        msg.textContent = error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message;
        msg.className = 'form-msg err';
      } finally {
        btn.disabled = false;
        btn.textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
      }
    });
  }

  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await supabaseClient.auth.signOut();
      adminPanelModal.style.display = 'none';
    });
  }

  const refreshBtn = document.getElementById('adminRefreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadAdminLeads);
  }

  async function loadAdminLeads() {
    const body = document.getElementById('adminLeadsBody');
    body.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">Загрузка...</td></tr>';
    
    const { data, error } = await supabaseClient.from('leads').select('*').order('created_at', { ascending: false });
    
    if (error) {
      body.innerHTML = `<tr><td colspan="6" style="text-align:center; color: red;">Ошибка: ${error.message}</td></tr>`;
      return;
    }
    allLeads = data || [];
    renderAdminTable();
  }

  function renderAdminTable() {
    const body = document.getElementById('adminLeadsBody');
    const searchText = document.getElementById('adminSearchInput').value.toLowerCase();
    const statusFilter = document.getElementById('adminStatusFilter').value;
    document.getElementById('adminTotalCount').textContent = `${allLeads.length} заявок`;
    
    const filtered = allLeads.filter(lead => {
      const matchSearch = (lead.email && lead.email.toLowerCase().includes(searchText)) || (lead.telegram && lead.telegram.toLowerCase().includes(searchText)) || (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchText));
      const matchStatus = statusFilter === 'all' || (lead.status || 'new') === statusFilter;
      return matchSearch && matchStatus;
    });

    body.innerHTML = '';
    if (filtered.length === 0) {
      body.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">Нет заявок</td></tr>';
      return;
    }

    filtered.forEach(lead => {
      const tr = document.createElement('tr');
      const date = new Date(lead.created_at).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
      const status = lead.status || 'new';
      
      tr.innerHTML = `
        <td>${date}</td>
        <td>${(lead.category || '—').toUpperCase()}</td>
        <td>${lead.answers?.budget || '—'}</td>
        <td><div style="font-size: 12px;">${lead.email || '—'}</div><div style="font-size: 12px; color: #229ED9;">${lead.telegram || '—'}</div></td>
        <td>
          <select class="filter-select" style="padding: 4px;" onchange="updateAdminStatus(${lead.id}, this.value)">
            <option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option>
            <option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option>
            <option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option>
            <option value="rejected" ${status === 'rejected' ? 'selected' : ''}>Отклонена</option>
          </select>
        </td>
        <td><button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px; color: red;" onclick="deleteAdminLead(${lead.id})">Удалить</button></td>
      `;
      body.appendChild(tr);
    });
  }

  const searchInput = document.getElementById('adminSearchInput');
  if (searchInput) searchInput.addEventListener('input', renderAdminTable);
  
  const statusFilterEl = document.getElementById('adminStatusFilter');
  if (statusFilterEl) statusFilterEl.addEventListener('change', renderAdminTable);

  window.updateAdminStatus = async function(id, newStatus) {
    const { error } = await supabaseClient.from('leads').update({ status: newStatus }).eq('id', id);
    if (error) alert('Ошибка: ' + error.message);
    else { const lead = allLeads.find(l => l.id === id); if (lead) lead.status = newStatus; }
  };

  window.deleteAdminLead = async function(id) {
    if (!confirm('Удалить заявку?')) return;
    const { error } = await supabaseClient.from('leads').delete().eq('id', id);
    if (error) alert('Ошибка: ' + error.message);
    else { allLeads = allLeads.filter(l => l.id !== id); renderAdminTable(); }
  };

  const exportBtn = document.getElementById('adminExportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (allLeads.length === 0) return alert('Нет данных');
      const headers = ['Дата', 'Устройство', 'Бюджет', 'Задачи', 'Email', 'Telegram', 'Статус'];
      const rows = allLeads.map(lead => [
        new Date(lead.created_at).toLocaleString('ru-RU'), lead.category || '', lead.answers?.budget || '',
        (lead.answers?.tasks || '').replace(/"/g, '""'), lead.email || '', lead.telegram || '',
        lead.status || 'new'
      ]);
      let csvContent = headers.join(';') + '\n';
      rows.forEach(row => { csvContent += row.map(cell => `"${cell}"`).join(';') + '\n'; });
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `kryojax_leads_${new Date().toISOString().split('T')[0]}.csv`; link.click();
    });
  }
});
