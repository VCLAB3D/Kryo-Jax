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
    // ... (Переводы как были ранее, они не меняются) ...
    "footer.copyright": "© 2026 KRYO-JAX. Engineering hardware selection."
  },
  nl: {
    // ... (Переводы как были ранее) ...
    "footer.copyright": "© 2026 KRYO-JAX. Ingenieursselectie van hardware."
  },
  ru: {
    // ... (Переводы как были ранее) ...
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
    if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (translations[lang] && translations[lang][key]) el.innerHTML = translations[lang][key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) el.placeholder = translations[lang][key];
  });
  document.documentElement.lang = lang;
  ['en', 'nl', 'ru'].forEach(l => {
    const btn = document.getElementById('lang-' + l);
    if (btn) btn.classList.toggle('active', l === lang);
  });
}

function setTheme(mode) {
  if (mode === 'overclock') document.body.classList.add('theme-overclock');
  else document.body.classList.remove('theme-overclock');
  localStorage.setItem('kryojax_theme', mode);
  const btnKryo = document.getElementById('mode-kryo');
  const btnOver = document.getElementById('mode-overclock');
  if (btnKryo && btnOver) {
    btnKryo.classList.toggle('active', mode === 'kryo');
    btnOver.classList.toggle('active', mode === 'overclock');
  }
}

// ==========================================
// 4. ИНИЦИАЛИЗАЦИЯ И ЛОГИКА АДМИНКИ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Инициализация языка и темы
  setLang(localStorage.getItem('kryojax_lang') || 'nl');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

  // --- ЛОГИКА ФОРМЫ (как была ранее) ---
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
      customBudgetInput.style.display = 'block'; customBudgetInput.required = true; customBudgetInput.focus();
    } else {
      customBudgetInput.style.display = 'none'; customBudgetInput.required = false; customBudgetInput.value = '';
    }
  });

  // Восстановление черновика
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
    form.reset(); customBudgetInput.style.display = 'none'; customBudgetInput.required = false;
    localStorage.removeItem('kryojax_draft'); formMsg.textContent = ''; formMsg.className = 'form-msg';
    successBlock.style.display = 'none'; document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const currentLang = localStorage.getItem('kryojax_lang') || 'nl';
      const shareData = { title: 'KRYO-JAX', text: 'Kies de juiste hardware met KRYO-JAX!', url: window.location.href };
      if (navigator.share) { try { await navigator.share(shareData); } catch (err) {} }
      else {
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
    if (honeypot) { formMsg.textContent = translations[currentLang]['form.ok']; formMsg.className = 'form-msg ok'; return; }

    const categoryEl = document.getElementById('categorySelect');
    const tasks = document.getElementById('tasksInput').value.trim();
    let email = document.getElementById('emailInput').value.trim();
    let telegram = document.getElementById('telegramInput').value.trim();
    const category = categoryEl.value;
    const budgetRaw = budgetSelect.value;
    let budgetText = '';
    let isValid = true;

    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    formMsg.textContent = ''; formMsg.className = 'form-msg';

    if (!category) { categoryEl.classList.add('input-error'); isValid = false; }
    if (!budgetRaw) { budgetSelect.classList.add('input-error'); isValid = false; }
    else if (budgetRaw === 'custom') {
      const customVal = parseFloat(customBudgetInput.value);
      if (isNaN(customVal) || customVal < 1 || customVal > 200000) {
        customBudgetInput.classList.add('input-error');
        formMsg.textContent = translations[currentLang]['form.err.customBudget']; formMsg.className = 'form-msg err';
        return;
      }
      budgetText = `€${customVal}`;
    } else { budgetText = translations[currentLang][`form.budget.${budgetRaw}`] || budgetRaw; }

    if (!isValid) { formMsg.textContent = translations[currentLang]['form.err.select']; formMsg.className = 'form-msg err'; return; }
    if (!email && !telegram) {
      formMsg.textContent = translations[currentLang]['form.err.contact']; formMsg.className = 'form-msg err';
      document.getElementById('emailInput').classList.add('input-error');
      document.getElementById('telegramInput').classList.add('input-error');
      return;
    }

    if (telegram) {
      if (telegram.includes('t.me/')) telegram = '@' + telegram.split('t.me/')[1].split('/')[0].split('?')[0];
      else if (!telegram.startsWith('@')) telegram = '@' + telegram;
    }

    isSubmitting = true; submitBtn.disabled = true; btnText.style.display = 'none'; btnSpinner.style.display = 'inline-block'; successBlock.style.display = 'none';

    try {
      const { data, error } = await supabaseClient.from('leads').insert([{ category, answers: { budget: budgetText, tasks }, email: email || null, telegram: telegram || null }]);
      if (error) throw error;

      formMsg.textContent = translations[currentLang]['form.ok']; formMsg.className = 'form-msg ok';
      const tgMessage = `Привет! Заявка с сайта KRYO-JAX.\n\nУстройство: ${translations[currentLang][`form.opt${category.charAt(0).toUpperCase() + category.slice(1)}`] || category}\nБюджет: ${budgetText}\n` + (tasks ? `Задачи: ${tasks}\n` : '') + (email ? `Email: ${email}\n` : '') + (telegram ? `Telegram: ${telegram}` : '');
      tgLink.href = `https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(tgMessage)}`;
      successBlock.style.display = 'block'; localStorage.removeItem('kryojax_draft');
      setTimeout(() => { form.reset(); customBudgetInput.style.display = 'none'; isSubmitting = false; }, 5000);
    } catch (error) {
      console.error('Supabase error:', error);
      formMsg.textContent = translations[currentLang]['form.err.db']; formMsg.className = 'form-msg err';
    } finally {
      submitBtn.disabled = false; btnText.style.display = 'inline-block'; btnSpinner.style.display = 'none';
      if (!successBlock.style.display || successBlock.style.display === 'none') isSubmitting = false;
    }
  });

  // --- ЛОГИКА АДМИНКИ ---
  const adminLoginForm = document.getElementById('adminLoginForm');
  const adminPanelModal = document.getElementById('adminPanelModal');
  
  adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    const btn = document.getElementById('adminLoginBtn');
    const msg = document.getElementById('adminLoginMsg');

    btn.textContent = 'Вход...'; btn.disabled = true; msg.textContent = '';

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
      msg.textContent = error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message;
      msg.className = 'form-msg err';
      btn.textContent = 'Войти'; btn.disabled = false;
    } else {
      document.getElementById('loginModal').style.display = 'none';
      adminPanelModal.style.display = 'flex';
      loadAdminLeads();
    }
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
    adminPanelModal.style.display = 'none';
  });

  document.getElementById('adminRefreshBtn').addEventListener('click', loadAdminLeads);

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

  document.getElementById('adminSearchInput').addEventListener('input', renderAdminTable);
  document.getElementById('adminStatusFilter').addEventListener('change', renderAdminTable);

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

  document.getElementById('adminExportBtn').addEventListener('click', () => {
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

  // Проверка сессии при загрузке (если админ уже вошел, можно сразу открыть панель, но мы просто оставим вход по кнопке)
  supabaseClient.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      // Опционально: можно автоматически открывать админку, если сессия жива
      // adminPanelModal.style.display = 'flex'; loadAdminLeads();
    }
  });
});
