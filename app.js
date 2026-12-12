const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let isSubmitting = false;

const translations = {
  ru: {
    "bar.mode": "Режим:", "nav.online": "Онлайн", "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет.",
    "hero.cta1": "Запустить подбор", "hero.cta2": "Модули подбора",
    "reviews.title": "Отзывы клиентов", "reviews.subtitle": "Реальные истории тех, кто уже сэкономил.", "reviews.leaveBtn": "Оставить отзыв",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Подключиться к подбору",
    "form.subtitle": "Выбери тип устройства, укажи бюджет и свой контакт — подготовим конфигурацию.",
    "form.select": "Выбери тип устройства",
    "form.optPC": "Стационарный ПК / Сборка", "form.optLaptop": "Ноутбук", "form.optPhone": "Смартфон", "form.optCombo": "Комплексный сетап",
    "form.budgetSelect": "Выберите бюджет",
    "form.budget.100_300": "€100 – €300", "form.budget.300_500": "€300 – €500", "form.budget.500_800": "€500 – €800",
    "form.budget.800_1200": "€800 – €1 200", "form.budget.1200_2000": "€1 200 – €2 000", "form.budget.2000_5000": "€2 000 – €5 000",
    "form.budget.5000_10000": "€5 000 – €10 000", "form.budget.10000_50000": "€10 000 – €50 000", "form.budget.50000_200000": "€50 000 – €200 000",
    "form.budgetCustom": "Своя сумма",
    "form.submit": "Отправить запрос", "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.ok": "Заявка отправлена!", "form.err.db": "Ошибка отправки.",
    "footer.copyright": "© 2026 KRYO-JAX. Инженерный подбор техники."
  }
};

function setLang(lang) {
  localStorage.setItem('kryojax_lang', 'ru');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations['ru'] && translations['ru'][key]) el.textContent = translations['ru'][key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (translations['ru'] && translations['ru'][key]) el.innerHTML = translations['ru'][key];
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

document.addEventListener('DOMContentLoaded', () => {
  setLang('ru');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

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
        card.innerHTML = `<div><div class="stars">${stars}</div><p class="review-text">«${review.text}»</p></div><div class="review-author">— ${review.name}</div>`;
        reviewsList.appendChild(card);
      });
    }
    loadReviews();

    if (openReviewFormBtn) openReviewFormBtn.addEventListener('click', () => { reviewModal.style.display = 'flex'; });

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

        if (error) { msg.textContent = 'Ошибка: ' + error.message; msg.className = 'form-msg err'; } 
        else { msg.textContent = 'Спасибо! Отзыв на модерации.'; msg.className = 'form-msg ok'; reviewForm.reset(); setTimeout(() => { reviewModal.style.display = 'none'; msg.textContent = ''; }, 2000); }
        btn.disabled = false;
      });
    }
  }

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
      
      let budgetText = budgetRaw;
      if (budgetRaw === 'custom') budgetText = `€${customBudgetInput.value}`;

      if (!category || !budgetRaw || (!email && !telegram)) {
        formMsg.textContent = translations['ru']['form.err.contact'];
        formMsg.className = 'form-msg err';
        return;
      }

      isSubmitting = true;
      document.getElementById('submitBtn').disabled = true;

      try {
        await supabaseClient.from('leads').insert([{ category, answers: { budget: budgetText, tasks }, email: email || null, telegram: telegram || null }]);
        formMsg.textContent = translations['ru']['form.ok'];
        formMsg.className = 'form-msg ok';
        form.reset();
        customBudgetInput.style.display = 'none';
      } catch (error) {
        formMsg.textContent = translations['ru']['form.err.db'];
        formMsg.className = 'form-msg err';
      } finally {
        isSubmitting = false;
        document.getElementById('submitBtn').disabled = false;
      }
    });
  }

  document.getElementById('adminTrigger')?.addEventListener('click', () => {
    document.getElementById('loginModal').style.display = 'flex';
  });
});
