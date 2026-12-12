// ==========================================
// 1. НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let isSubmitting = false;

// ==========================================
// 2. СЛОВАРИ ПЕРЕВОДОВ (i18n)
// ==========================================
const translations = {
  en: {
    "bar.mode": "Theme:", "nav.online": "Online", "nav.cta": "Pick hardware",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Cold calculation and <span>maximum</span> power without overpaying",
    "hero.subtitle": "Direct selection of custom PCs, laptops and smartphones for your tasks and budget.",
    "hero.cta1": "Start selection", "hero.cta2": "Selection modules",
    "directions.title": "Selection modules", "directions.subtitle": "We pick proven hardware in any class.",
    "card1.tag": "// 01. HEAVY RIGS", "card1.title": "Custom PCs", "card1.desc": "Balanced builds for gaming, rendering, neural networks and streaming.",
    "card2.tag": "// 02. CYBER DECKS", "card2.title": "Laptops", "card2.desc": "We find models without overheating and dim screens.",
    "card3.tag": "// 03. POCKET CHROME", "card3.title": "Smartphones", "card3.desc": "We pick the best devices by chipsets, cameras and screens.",
    "reviews.title": "Client Reviews", "reviews.subtitle": "Real stories from those who already saved.", "reviews.leaveBtn": "Leave a review",
    "reviews.formTitle": "Write a review", "reviews.submit": "Submit",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Connect to selection",
    "form.subtitle": "Choose the device type, specify your budget and contact — we'll prepare a configuration.",
    "form.select": "Choose device type",
    "form.optPC": "Desktop PC / Build", "form.optLaptop": "Laptop", "form.optPhone": "Smartphone", "form.optCombo": "Complete setup",
    "form.budgetSelect": "Choose your budget",
    "form.budget.100_300": "€100 – €300", "form.budget.300_500": "€300 – €500", "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200", "form.budget.1200_2000": "€1 200 – €2 000", "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000", "form.budget.10000_50000": "€10 000 – €50 000", "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Custom amount", "form.tasksPlaceholder": "Tasks for the hardware...",
    "form.submit": "Send request", "form.err.contact": "Please provide at least Email or Telegram.",
    "form.ok": "Request sent!", "form.err.db": "Error sending request.",
    "footer.copyright": "© 2026 KRYO-JAX. Engineering hardware selection."
  },
  nl: {
    "bar.mode": "Thema:", "nav.online": "Online", "nav.cta": "Hardware kiezen",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen",
    "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones voor jouw taken en budget.",
    "hero.cta1": "Start selectie", "hero.cta2": "Selectiemodules",
    "directions.title": "Selectiemodules", "directions.subtitle": "We kiezen bewezen hardware in elke klasse.",
    "card1.tag": "// 01. HEAVY RIGS", "card1.title": "Custom pc's", "card1.desc": "Gebalanceerde builds voor gaming, renderen, neurale netwerken en streaming.",
    "card2.tag": "// 02. CYBER DECKS", "card2.title": "Laptops", "card2.desc": "We vinden modellen zonder oververhitting en dimme schermen.",
    "card3.tag": "// 03. POCKET CHROME", "card3.title": "Smartphones", "card3.desc": "We kiezen de beste toestellen op basis van chipsets, camera's en schermen.",
    "reviews.title": "Klantreviews", "reviews.subtitle": "Echte verhalen van degenen die al hebben bespaard.", "reviews.leaveBtn": "Laat een review achter",
    "reviews.formTitle": "Schrijf een review", "reviews.submit": "Verstuur",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Aansluiten bij selectie",
    "form.subtitle": "Kies het type toestel, geef je budget en contact op — we bereiden een configuratie voor.",
    "form.select": "Kies type toestel",
    "form.optPC": "Desktop pc / Build", "form.optLaptop": "Laptop", "form.optPhone": "Smartphone", "form.optCombo": "Complete setup",
    "form.budgetSelect": "Kies je budget",
    "form.budget.100_300": "€100 – €300", "form.budget.300_500": "€300 – €500", "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200", "form.budget.1200_2000": "€1 200 – €2 000", "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000", "form.budget.10000_50000": "€10 000 – €50 000", "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Eigen bedrag", "form.tasksPlaceholder": "Taken voor de hardware...",
    "form.submit": "Verstuur aanvraag", "form.err.contact": "Geef minimaal een E-mail of Telegram op.",
    "form.ok": "Aanvraag verzonden!", "form.err.db": "Fout bij verzenden.",
    "footer.copyright": "© 2026 KRYO-JAX. Ingenieursselectie van hardware."
  },
  ru: {
    "bar.mode": "Режим:", "nav.online": "Онлайн", "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет.",
    "hero.cta1": "Запустить подбор", "hero.cta2": "Модули подбора",
    "directions.title": "Модули подбора", "directions.subtitle": "Отбираем проверенное железо в любом классе.",
    "card1.tag": "// 01. HEAVY RIGS", "card1.title": "Кастомные ПК", "card1.desc": "Сбалансированные сборки для игр, рендера, нейросетей и стриминга.",
    "card2.tag": "// 02. CYBER DECKS", "card2.title": "Ноутбуки", "card2.desc": "Находим модели без перегрева и тусклых экранов.",
    "card3.tag": "// 03. POCKET CHROME", "card3.title": "Смартфоны", "card3.desc": "Подбираем лучшие аппараты по чипсетам, камерам и экранам.",
    "reviews.title": "Отзывы клиентов", "reviews.subtitle": "Реальные истории тех, кто уже сэкономил.", "reviews.leaveBtn": "Оставить отзыв",
    "reviews.formTitle": "Написать отзыв", "reviews.submit": "Отправить",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Подключиться к подбору",
    "form.subtitle": "Выбери тип устройства, укажи бюджет и свой контакт — подготовим конфигурацию.",
    "form.select": "Выбери тип устройства",
    "form.optPC": "Стационарный ПК / Сборка", "form.optLaptop": "Ноутбук", "form.optPhone": "Смартфон", "form.optCombo": "Комплексный сетап",
    "form.budgetSelect": "Выберите бюджет",
    "form.budget.100_300": "€100 – €300", "form.budget.300_500": "€300 – €500", "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200", "form.budget.1200_2000": "€1 200 – €2 000", "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000", "form.budget.10000_50000": "€10 000 – €50 000", "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Своя сумма", "form.tasksPlaceholder": "Задачи для техники...",
    "form.submit": "Отправить запрос", "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.ok": "Заявка отправлена!", "form.err.db": "Ошибка отправки.",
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
// 4. ЛОГИКА САЙТА (ФОРМА И ОТЗЫВЫ)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  setLang(localStorage.getItem('kryojax_lang') || 'nl');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

  // --- ОТЗЫВЫ ---
  const reviewsList = document.getElementById('reviewsList');
  const openReviewFormBtn = document.getElementById('openReviewFormBtn');
  const reviewModal = document.getElementById('reviewModal');
  const reviewForm = document.getElementById('reviewForm');

  if (reviewsList) {
    async function loadReviews() {
      const { data, error } = await supabaseClient.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false }).limit(3);
      if (error || !data) return;
      
      reviewsList.innerHTML = '';
      if (data.length === 0) {
        reviewsList.innerHTML = '<p style="text-align:center; color: var(--text-muted); grid-column: span 3;">Пока нет отзывов. Будьте первым!</p>';
        return;
      }

      data.forEach(review => {
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
          <div>
            <div class="stars">${stars}</div>
            <p class="review-text">«${review.text}»</p>
          </div>
          <div class="review-author">— ${review.name}</div>
        `;
        reviewsList.appendChild(card);
      });
    }
    loadReviews();

    if (openReviewFormBtn) {
      openReviewFormBtn.addEventListener('click', () => {
        reviewModal.style.display = 'flex';
      });
    }

    if (reviewForm) {
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reviewName').value.trim();
        const text = document.getElementById('reviewText').value.trim();
        const rating = parseInt(document.getElementById('reviewRating').value);
        const msg = document.getElementById('reviewMsg');
        const btn = document.getElementById('submitReviewBtn');

        btn.disabled = true;
        msg.textContent = 'Отправка...';

        const { error } = await supabaseClient.from('reviews').insert([{ name, text, rating }]);

        if (error) {
          msg.textContent = 'Ошибка: ' + error.message;
          msg.className = 'form-msg err';
        } else {
          msg.textContent = 'Спасибо! Отзыв на модерации.';
          msg.className = 'form-msg ok';
          reviewForm.reset();
          setTimeout(() => {
            reviewModal.style.display = 'none';
            msg.textContent = '';
          }, 2000);
        }
        btn.disabled = false;
      });
    }
  }

  // --- ФОРМА ЗАЯВКИ ---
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
      if (isSubmitting) return;
      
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

      isSubmitting = true;
      document.getElementById('submitBtn').disabled = true;

      try {
        await supabaseClient.from('leads').insert([{
          category, answers: { budget: budgetText, tasks }, email: email || null, telegram: telegram || null
        }]);
        formMsg.textContent = translations[currentLang]['form.ok'];
        formMsg.className = 'form-msg ok';
        form.reset();
        customBudgetInput.style.display = 'none';
      } catch (error) {
        formMsg.textContent = translations[currentLang]['form.err.db'];
        formMsg.className = 'form-msg err';
      } finally {
        isSubmitting = false;
        document.getElementById('submitBtn').disabled = false;
      }
    });
  }

  // Открытие модалки админа
  document.getElementById('adminTrigger')?.addEventListener('click', () => {
    document.getElementById('loginModal').style.display = 'flex';
  });
});
