// ==========================================
// 1. НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================================
// 2. ПЕРЕВОДЫ
// ==========================================
const translations = {
  en: {
    "bar.mode": "Theme:", "nav.online": "Online", "nav.cta": "Pick hardware",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Cold calculation and <span>maximum</span> power without overpaying",
    "hero.subtitle": "Direct selection of custom PCs, laptops and smartphones.",
    "hero.cta1": "Start selection", "hero.cta2": "Selection modules",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Connect to selection",
    "form.select": "Choose device type", "form.budgetSelect": "Choose your budget",
    "form.submit": "Send request", "form.err.contact": "Please provide at least Email or Telegram.",
    "form.ok": "Request sent!", "form.err.db": "Error sending request.",
    "footer.copyright": "© 2026 KRYO-JAX."
  },
  nl: {
    "bar.mode": "Thema:", "nav.online": "Online", "nav.cta": "Hardware kiezen",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen",
    "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones.",
    "hero.cta1": "Start selectie", "hero.cta2": "Selectiemodules",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Aansluiten bij selectie",
    "form.select": "Kies type toestel", "form.budgetSelect": "Kies je budget",
    "form.submit": "Verstuur aanvraag", "form.err.contact": "Geef minimaal een E-mail of Telegram op.",
    "form.ok": "Aanvraag verzonden!", "form.err.db": "Fout bij verzenden.",
    "footer.copyright": "© 2026 KRYO-JAX."
  },
  ru: {
    "bar.mode": "Режим:", "nav.online": "Онлайн", "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов.",
    "hero.cta1": "Запустить подбор", "hero.cta2": "Модули подбора",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Подключиться к подбору",
    "form.select": "Выбери тип устройства", "form.budgetSelect": "Выберите бюджет",
    "form.submit": "Отправить запрос", "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.ok": "Заявка отправлена!", "form.err.db": "Ошибка отправки.",
    "footer.copyright": "© 2026 KRYO-JAX."
  }
};

// ==========================================
// 3. ЯЗЫКИ И ТЕМЫ
// ==========================================
function setLang(lang) {
  localStorage.setItem('kryojax_lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (translations[lang] && translations[lang][key]) el.innerHTML = translations[lang][key];
  });
  document.documentElement.lang = lang;
  ['en', 'nl', 'ru'].forEach(l => {
    const btn = document.getElementById('lang-' + l);
    if (btn) btn.classList.toggle('active', l === lang);
  });
}

function setTheme(mode) {
  document.body.classList.toggle('theme-overclock', mode === 'overclock');
  localStorage.setItem('kryojax_theme', mode);
  const btnKryo = document.getElementById('mode-kryo');
  const btnOver = document.getElementById('mode-overclock');
  if (btnKryo && btnOver) {
    btnKryo.classList.toggle('active', mode === 'kryo');
    btnOver.classList.toggle('active', mode === 'overclock');
  }
}

// ==========================================
// 4. ФОРМА САЙТА
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  setLang(localStorage.getItem('kryojax_lang') || 'nl');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

  const form = document.getElementById('leadForm');
  const budgetSelect = document.getElementById('budgetInput');
  const customBudgetInput = document.getElementById('customBudgetInput');
  
  if (budgetSelect) {
    budgetSelect.addEventListener('change', () => {
      customBudgetInput.style.display = budgetSelect.value === 'custom' ? 'block' : 'none';
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formMsg = document.getElementById('formMsg');
      const category = document.getElementById('categorySelect').value;
      const budgetRaw = budgetSelect.value;
      const tasks = document.getElementById('tasksInput').value.trim();
      const email = document.getElementById('emailInput').value.trim();
      const telegram = document.getElementById('telegramInput').value.trim();
      const currentLang = localStorage.getItem('kryojax_lang') || 'nl';
      
      let budgetText = budgetRaw;
      if (budgetRaw === 'custom') budgetText = `€${customBudgetInput.value}`;

      if (!category || !budgetRaw || (!email && !telegram)) {
        formMsg.textContent = translations[currentLang]['form.err.contact'];
        formMsg.className = 'form-msg err';
        return;
      }

      try {
        await supabaseClient.from('leads').insert([{
          category, answers: { budget: budgetText, tasks }, email: email || null, telegram: telegram || null
        }]);
        formMsg.textContent = translations[currentLang]['form.ok'];
        formMsg.className = 'form-msg ok';
        form.reset();
      } catch (error) {
        formMsg.textContent = translations[currentLang]['form.err.db'];
        formMsg.className = 'form-msg err';
      }
    });
  }
});
