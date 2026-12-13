const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let isSubmitting = false;
let quizData = { category: '', task: '', budget: '' };

const translations = {
  en: { "bar.mode": "Theme:", "nav.cta": "Pick hardware", "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL", "hero.title": "Cold calculation and <span>maximum</span> power without overpaying", "hero.subtitle": "Direct selection of custom PCs, laptops and smartphones for your tasks and budget.", "hero.cta1": "Start selection", "hero.cta2": "Selection modules", "reviews.title": "Client Reviews", "reviews.subtitle": "Real stories from those who already saved.", "reviews.leaveBtn": "Leave a review", "form.kicker": "JACK IN // REQUEST", "form.title": "Connect to selection", "form.subtitle": "Choose the device type, specify your budget and contact — we'll prepare a configuration.", "form.select": "Choose device type", "form.optPC": "Desktop PC / Build", "form.optLaptop": "Laptop", "form.optPhone": "Smartphone", "form.optCombo": "Complete setup", "form.budgetSelect": "Choose your budget", "form.budgetCustom": "Custom amount", "form.submit": "Send request", "form.err.contact": "Please provide at least Email or Telegram.", "form.ok": "Request sent!", "form.err.db": "Error sending request.", "footer.copyright": "© 2026 KRYO-JAX. Engineering hardware selection." },
  nl: { "bar.mode": "Thema:", "nav.cta": "Hardware kiezen", "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL", "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen", "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones voor jouw taken en budget.", "hero.cta1": "Start selectie", "hero.cta2": "Selectiemodules", "reviews.title": "Klantreviews", "reviews.subtitle": "Echte verhalen van degenen die al hebben bespaard.", "reviews.leaveBtn": "Laat een review achter", "form.kicker": "JACK IN // REQUEST", "form.title": "Aansluiten bij selectie", "form.subtitle": "Kies het type toestel, geef je budget en contact op — we bereiden een configuratie voor.", "form.select": "Kies type toestel", "form.optPC": "Desktop pc / Build", "form.optLaptop": "Laptop", "form.optPhone": "Smartphone", "form.optCombo": "Complete setup", "form.budgetSelect": "Kies je budget", "form.budgetCustom": "Eigen bedrag", "form.submit": "Verstuur aanvraag", "form.err.contact": "Geef minimaal een E-mail of Telegram op.", "form.ok": "Aanvraag verzonden!", "form.err.db": "Fout bij verzenden.", "footer.copyright": "© 2026 KRYO-JAX. Ingenieursselectie van hardware." },
  ru: { "bar.mode": "Режим:", "nav.cta": "Подобрать железо", "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL", "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат", "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет.", "hero.cta1": "Запустить подбор", "hero.cta2": "Модули подбора", "reviews.title": "Отзывы клиентов", "reviews.subtitle": "Реальные истории тех, кто уже сэкономил.", "reviews.leaveBtn": "Оставить отзыв", "form.kicker": "JACK IN // REQUEST", "form.title": "Подключиться к подбору", "form.subtitle": "Выбери тип устройства, укажи бюджет и свой контакт — подготовим конфигурацию.", "form.select": "Выбери тип устройства", "form.optPC": "Стационарный ПК / Сборка", "form.optLaptop": "Ноутбук", "form.optPhone": "Смартфон", "form.optCombo": "Комплексный сетап", "form.budgetSelect": "Выберите бюджет", "form.budgetCustom": "Своя сумма", "form.submit": "Отправить запрос", "form.err.contact": "Укажите хотя бы Email или Telegram.", "form.ok": "Заявка отправлена!", "form.err.db": "Ошибка отправки.", "footer.copyright": "© 2026 KRYO-JAX. Инженерный подбор техники." }
};

function setLang(lang) {
  localStorage.setItem('kryojax_lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => { const key = el.getAttribute('data-i18n'); if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key]; });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { const key = el.getAttribute('data-i18n-html'); if (translations[lang] && translations[lang][key]) el.innerHTML = translations[lang][key]; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const key = el.getAttribute('data-i18n-placeholder'); if (translations[lang] && translations[lang][key]) el.placeholder = translations[lang][key]; });
  document.documentElement.lang = lang;
  ['en', 'nl', 'ru'].forEach(l => { const btn = document.getElementById('lang-' + l); if (btn) btn.classList.toggle('active', l === lang); });
}

function setTheme(mode) {
  document.body.classList.toggle('theme-overclock', mode === 'overclock');
  localStorage.setItem('kryojax_theme', mode);
  const btnKryo = document.getElementById('mode-kryo');
  const btnOver = document.getElementById('mode-overclock');
  if (btnKryo && btnOver) { btnKryo.classList.toggle('active', mode === 'kryo'); btnOver.classList.toggle('active', mode === 'overclock'); }
}

// --- ЛОГИКА КВИЗА ---
window.selectQuizOption = function(key, value) {
  quizData[key] = value;
  if (key === 'category') { document.getElementById('step-1').classList.remove('active'); document.getElementById('step-2').classList.add('active'); }
  else if (key === 'task') { document.getElementById('step-2').classList.remove('active'); document.getElementById('step-3').classList.add('active'); }
  else if (key === 'budget') {
    if (value === 'custom') { document.getElementById('customBudgetWrap').style.display = 'block'; document.querySelectorAll('#step-3 .quiz-btn').forEach(b => b.style.display = 'none'); }
    else { document.getElementById('step-3').classList.remove('active'); document.getElementById('step-4').classList.add('active'); }
  }
};

window.submitCustomBudget = function() {
  const val = document.getElementById('customBudgetInput').value;
  if (!val || val < 1) return alert('Введите сумму');
  quizData.budget = `€${val}`;
  document.getElementById('step-3').classList.remove('active');
  document.getElementById('step-4').classList.add('active');
};

window.submitQuiz = async function() {
  if (isSubmitting) return;
  const email = document.getElementById('quizEmail').value.trim();
  const telegram = document.getElementById('quizTelegram').value.trim();
  const msg = document.getElementById('quizMsg');

  if (!email && !telegram) { msg.textContent = 'Укажите Email или Telegram.'; msg.className = 'form-msg err'; return; }

  isSubmitting = true;
  msg.textContent = 'Отправка...'; msg.className = 'form-msg';

  try {
    await supabaseClient.from('leads').insert([{ 
      category: quizData.category, 
      answers: { budget: quizData.budget, tasks: quizData.task }, 
      email: email || null, 
      telegram: telegram || null 
    }]);
    msg.textContent = 'Заявка отправлена! Мы свяжемся с вами.'; msg.className = 'form-msg ok';
    setTimeout(() => {
      document.getElementById('step-4').classList.remove('active');
      document.getElementById('step-1').classList.add('active');
      document.getElementById('quizEmail').value = '';
      document.getElementById('quizTelegram').value = '';
      quizData = { category: '', task: '', budget: '' };
      msg.textContent = '';
    }, 3000);
  } catch (error) {
    msg.textContent = 'Ошибка: ' + error.message; msg.className = 'form-msg err';
  } finally { isSubmitting = false; }
};

document.addEventListener('DOMContentLoaded', () => {
  setLang(localStorage.getItem('kryojax_lang') || 'ru');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

  // --- ЗАГРУЗКА ОТЗЫВОВ ---
  const reviewsList = document.getElementById('reviewsList');
  if (reviewsList) {
    async function loadReviews() {
      const { data, error } = await supabaseClient.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false }).limit(3);
      if (error || !data) return;
      reviewsList.innerHTML = '';
      if (data.length === 0) { reviewsList.innerHTML = '<p style="text-align:center; color: var(--text-muted); grid-column: span 3;">Пока нет отзывов. Будьте первым!</p>'; return; }
      data.forEach(review => {
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `<div><div class="stars">${stars}</div><p class="review-text">«${review.text}»</p></div><div class="review-author">— ${review.name}</div>`;
        reviewsList.appendChild(card);
      });
    }
    loadReviews();
    window.loadReviews = loadReviews;
  }

  const reviewForm = document.getElementById('reviewForm');
  const reviewMsg = document.getElementById('reviewMsg');
  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reviewName').value.trim();
      const text = document.getElementById('reviewText').value.trim();
      const rating = parseInt(document.getElementById('reviewRating').value);
      const submitBtn = document.getElementById('submitReviewBtn');
      if (!name || !text) { reviewMsg.textContent = 'Заполните имя и текст отзыва.'; reviewMsg.className = 'form-msg err'; return; }
      submitBtn.disabled = true; reviewMsg.textContent = 'Отправка...'; reviewMsg.className = 'form-msg';
      try {
        const { error } = await supabaseClient.from('reviews').insert([{ name, text, rating }]).select('');
        if (error) throw error;
        reviewMsg.textContent = 'Спасибо! Отзыв отправлен на модерацию.'; reviewMsg.className = 'form-msg ok';
        reviewForm.reset();
        setTimeout(() => { document.getElementById('reviewModal').style.display = 'none'; reviewMsg.textContent = ''; }, 2000);
      } catch (error) { reviewMsg.textContent = 'Ошибка: ' + error.message; reviewMsg.className = 'form-msg err'; }
      finally { submitBtn.disabled = false; }
    });
  }

  document.getElementById('adminTrigger')?.addEventListener('click', () => {
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (session) { document.getElementById('mainSite').style.display = 'none'; document.getElementById('adminApp').style.display = 'flex'; loadAdminLeads(); }
      else { document.getElementById('loginModal').style.display = 'flex'; }
    });
  });

  const openReviewFormBtn = document.getElementById('openReviewFormBtn');
  const reviewModal = document.getElementById('reviewModal');
  if (openReviewFormBtn && reviewModal) { openReviewFormBtn.addEventListener('click', () => { reviewModal.style.display = 'flex'; }); }

  // --- ЛОГИКА КАЛЬКУЛЯТОРА ---
  const calcSlider = document.getElementById('calcSlider');
  const calcBudgetDisplay = document.getElementById('calcBudgetDisplay');
  const calcShopPrice = document.getElementById('calcShopPrice');
  const calcOurPrice = document.getElementById('calcOurPrice');
  const calcSavings = document.getElementById('calcSavings');

  if (calcSlider) {
    calcSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      calcBudgetDisplay.textContent = `€${val}`;
      calcShopPrice.textContent = `€${val}`;
      const savings = Math.round(val * 0.15);
      const ourPrice = val - savings;
      calcOurPrice.textContent = `€${ourPrice}`;
      calcSavings.textContent = `€${savings}`;
    });
  }
});
