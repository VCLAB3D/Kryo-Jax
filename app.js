// ==========================================
// 1. НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let allLeads = [];
let currentLeadId = null;
let selectedLeads = new Set();
let realtimeSubscription = null;
let isRegisterMode = false;
let isSubmitting = false;

// Звук для уведомлений (Base64 короткого "дзынь")
const notificationSound = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQBvT18AAAAA...");

// ==========================================
// 2. СЛОВАРИ ПЕРЕВОДОВ (i18n)
// ==========================================
const translations = {
  nl: {
    "bar.mode": "Thema:", "nav.online": "Online", "nav.cta": "Hardware kiezen",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Koude berekening en <span>maximaal</span> vermogen zonder te veel te betalen",
    "hero.subtitle": "Directe selectie van custom pc's, laptops en smartphones voor jouw taken en budget.",
    "hero.cta1": "Start selectie", "hero.cta2": "Selectiemodules",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Aansluiten bij selectie",
    "form.select": "Kies type toestel", "form.budgetSelect": "Kies je budget",
    "form.submit": "Verstuur aanvraag", "form.err.contact": "Geef minimaal een E-mail of Telegram op.",
    "form.ok": "Aanvraag verzonden! We nemen snel contact met je op.",
    "form.err.db": "Fout bij verzenden. Probeer het opnieuw.",
    "footer.copyright": "© 2026 KRYO-JAX."
  },
  ru: {
    "bar.mode": "Режим:", "nav.online": "Онлайн", "nav.cta": "Подобрать железо",
    "hero.kicker": "KRYO-JAX // HARDWARE TERMINAL",
    "hero.title": "Холодный расчет и <span>максимум</span> мощности без переплат",
    "hero.subtitle": "Прямой подбор кастомных ПК, ноутбуков и смартфонов под твои задачи и бюджет.",
    "hero.cta1": "Запустить подбор", "hero.cta2": "Модули подбора",
    "form.kicker": "JACK IN // REQUEST", "form.title": "Подключиться к подбору",
    "form.select": "Выбери тип устройства", "form.budgetSelect": "Выберите бюджет",
    "form.submit": "Отправить запрос", "form.err.contact": "Укажите хотя бы Email или Telegram.",
    "form.ok": "Заявка отправлена! Мы свяжемся с вами.",
    "form.err.db": "Ошибка отправки. Попробуйте еще раз.",
    "footer.copyright": "© 2026 KRYO-JAX."
  }
};

// ==========================================
// 3. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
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
}

function setTheme(mode) {
  document.body.classList.toggle('theme-overclock', mode === 'overclock');
  localStorage.setItem('kryojax_theme', mode);
  document.getElementById('mode-kryo').classList.toggle('active', mode === 'kryo');
  document.getElementById('mode-overclock').classList.toggle('active', mode === 'overclock');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.borderLeftColor = type === 'error' ? 'var(--error)' : type === 'success' ? 'var(--success)' : 'var(--accent)';
  toast.innerHTML = `<span>${message}</span><button class="toast-close">&times;</button>`;
  container.appendChild(toast);
  
  toast.querySelector('.toast-close').onclick = () => toast.remove();
  setTimeout(() => { if(toast.parentNode) toast.remove(); }, 5000);
}

// Форматирование времени "2 часа назад"
function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 60) return 'Только что';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} мин. назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч. назад`;
  const days = Math.floor(hours / 24);
  return `${days} дн. назад`;
}

// Проверка, просрочена ли заявка (висит больше 24 часов)
function isOverdue(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  return (now - date) > 24 * 60 * 60 * 1000;
}

// Подсветка поиска
function highlightText(text, query) {
  if (!query || !text) return text;
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark class="mark-highlight">$1</mark>');
}

// ==========================================
// 4. ЛОГИКА САЙТА (ФОРМА)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  setLang(localStorage.getItem('kryojax_lang') || 'nl');
  setTheme(localStorage.getItem('kryojax_theme') || 'kryo');

  // Открытие админки
  document.getElementById('adminTrigger').addEventListener('click', () => {
    document.getElementById('loginModal').style.display = 'flex';
  });

  // Логика формы
  const form = document.getElementById('leadForm');
  const budgetSelect = document.getElementById('budgetInput');
  const customBudgetInput = document.getElementById('customBudgetInput');
  
  budgetSelect.addEventListener('change', () => {
    customBudgetInput.style.display = budgetSelect.value === 'custom' ? 'block' : 'none';
  });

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
    if (budgetRaw === 'custom') {
      budgetText = `€${customBudgetInput.value}`;
    }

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
    } catch (error) {
      formMsg.textContent = translations[currentLang]['form.err.db'];
      formMsg.className = 'form-msg err';
    } finally {
      isSubmitting = false;
      document.getElementById('submitBtn').disabled = false;
    }
  });
});

// ==========================================
// 5. АВТОРИЗАЦИЯ (ВХОД/РЕГИСТРАЦИЯ)
// ==========================================
window.switchAuthTab = function(mode) {
  isRegisterMode = mode === 'register';
  document.getElementById('authModalTitle').textContent = isRegisterMode ? 'Регистрация' : 'Вход в админку';
  document.getElementById('adminAuthBtn').textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  document.getElementById('tabRegister').style.borderBottomColor = isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabRegister').style.color = isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
  document.getElementById('tabLogin').style.borderBottomColor = !isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabLogin').style.color = !isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
};

document.getElementById('adminAuthForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;
  const msg = document.getElementById('adminLoginMsg');

  msg.textContent = 'Загрузка...';
  try {
    if (isRegisterMode) {
      const { error } = await supabaseClient.auth.signUp({ email, password });
      if (error) throw error;
      msg.textContent = 'Успешно! Войдите.';
      switchAuthTab('login');
    } else {
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      document.getElementById('loginModal').style.display = 'none';
      openAdminPanel();
    }
  } catch (error) {
    msg.textContent = error.message;
    msg.className = 'form-msg err';
  }
});

document.getElementById('adminLogoutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  document.getElementById('adminApp').style.display = 'none';
  document.getElementById('mainSite').style.display = 'block';
  if (realtimeSubscription) supabaseClient.removeSubscription(realtimeSubscription);
});

// ==========================================
// 6. АДМИНКА: ЗАГРУЗКА И ОТОБРАЖЕНИЕ
// ==========================================
function openAdminPanel() {
  document.getElementById('mainSite').style.display = 'none';
  document.getElementById('adminApp').style.display = 'flex';
  loadAdminLeads();
  setupRealtime();
}

async function loadAdminLeads() {
  const body = document.getElementById('adminLeadsBody');
  body.innerHTML = '<tr><td colspan="7" style="text-align:center;">Загрузка...</td></tr>';
  
  const { data, error } = await supabaseClient.from('leads').select('*').order('created_at', { ascending: false });
  
  if (error) {
    body.innerHTML = `<tr><td colspan="7" style="text-align:center; color: red;">Ошибка: ${error.message}</td></tr>`;
    return;
  }
  allLeads = data || [];
  renderAdminTable();
  updateDashboard();
}

function renderAdminTable() {
  const body = document.getElementById('adminLeadsBody');
  const searchQuery = document.getElementById('adminSearchInput').value.toLowerCase();
  const statusFilter = document.getElementById('adminStatusFilter').value;
  const dateFilter = document.getElementById('adminDateFilter').value;

  const now = new Date();
  const filtered = allLeads.filter(lead => {
    // Поиск
    const textMatch = (lead.email && lead.email.toLowerCase().includes(searchQuery)) ||
                      (lead.telegram && lead.telegram.toLowerCase().includes(searchQuery)) ||
                      (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchQuery));
    
    // Статус
    const statusMatch = statusFilter === 'all' || (lead.status || 'new') === statusFilter;
    
    // Дата
    let dateMatch = true;
    if (dateFilter === 'today') {
      dateMatch = new Date(lead.created_at).toDateString() === now.toDateString();
    } else if (dateFilter === 'week') {
      dateMatch = (now - new Date(lead.created_at)) < 7 * 24 * 60 * 60 * 1000;
    } else if (dateFilter === 'month') {
      dateMatch = (now - new Date(lead.created_at)) < 30 * 24 * 60 * 60 * 1000;
    }

    return textMatch && statusMatch && dateMatch;
  });

  if (filtered.length === 0) {
    body.innerHTML = '<tr><td colspan="7" style="text-align:center;">Нет заявок</td></tr>';
    return;
  }

  body.innerHTML = '';
  filtered.forEach(lead => {
    const tr = document.createElement('tr');
    const status = lead.status || 'new';
    const isChecked = selectedLeads.has(lead.id) ? 'checked' : '';
    const waitingTime = timeAgo(lead.created_at);
    const overdueClass = isOverdue(lead.created_at) && status === 'new' ? 'overdue' : '';

    // Безопасный вывод (с подсветкой)
    const safeEmail = highlightText(lead.email || '—', searchQuery);
    const safeTelegram = highlightText(lead.telegram || '—', searchQuery);

    tr.innerHTML = `
      <td data-label="Выбрать"><input type="checkbox" class="lead-checkbox" data-id="${lead.id}" ${isChecked}></td>
      <td data-label="Время">
        ${new Date(lead.created_at).toLocaleDateString('ru-RU')}
        <span class="time-waiting ${overdueClass}">${waitingTime}</span>
      </td>
      <td data-label="Устройство">${(lead.category || '—').toUpperCase()}</td>
      <td data-label="Бюджет">${lead.answers?.budget || '—'}</td>
      <td data-label="Контакты">${safeEmail}<br><span style="color:var(--tg-color);">${safeTelegram}</span></td>
      <td data-label="Статус">
        <select class="status-select" onchange="updateAdminStatus(${lead.id}, this.value)" style="background: transparent; border: 1px solid var(--border); color: var(--text-main); padding: 4px; border-radius: 4px;">
          <option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option>
          <option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option>
          <option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option>
          <option value="rejected" ${status === 'rejected' ? 'selected' : ''}>Отклонена</option>
          <option value="archive" ${status === 'archive' ? 'selected' : ''}>В архив</option>
        </select>
      </td>
      <td data-label="Действия">
        <button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px;" onclick="openLeadDetail(${lead.id})">Детали</button>
      </td>
    `;
    body.appendChild(tr);
  });

  // Обновляем чекбоксы массового выбора
  document.getElementById('selectAllCheckbox').checked = filtered.length > 0 && selectedLeads.size === filtered.length;
  document.getElementById('adminDeleteSelectedBtn').style.display = selectedLeads.size > 0 ? 'inline-block' : 'none';

  // Слушатели чекбоксов
  document.querySelectorAll('.lead-checkbox').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const id = parseInt(e.target.dataset.id);
      if (e.target.checked) selectedLeads.add(id);
      else selectedLeads.delete(id);
      document.getElementById('adminDeleteSelectedBtn').style.display = selectedLeads.size > 0 ? 'inline-block' : 'none';
    });
  });
}

function updateDashboard() {
  const total = allLeads.length;
  const newCount = allLeads.filter(l => !l.status || l.status === 'new').length;
  const progressCount = allLeads.filter(l => l.status === 'in_progress').length;
  const doneCount = allLeads.filter(l => l.status === 'done').length;
  const conversion = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statNew').textContent = newCount;
  document.getElementById('statProgress').textContent = progressCount;
  document.getElementById('statDone').textContent = doneCount;
  document.getElementById('statConversion').textContent = `${conversion}%`;

  const badge = document.getElementById('newBadge');
  if (newCount > 0) {
    badge.textContent = `${newCount} новых`;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

// ==========================================
// 7. ВЗАИМОДЕЙСТВИЕ С АДМИНКОЙ
// ==========================================
window.updateAdminStatus = async function(id, newStatus) {
  const { error } = await supabaseClient.from('leads').update({ status: newStatus, updated_at: new Date() }).eq('id', id);
  if (error) return showToast('Ошибка: ' + error.message, 'error');
  const lead = allLeads.find(l => l.id === id);
  if (lead) lead.status = newStatus;
  updateDashboard();
};

window.openLeadDetail = function(id) {
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return;
  currentLeadId = id;

  document.getElementById('detailLeadId').textContent = `#${id}`;
  document.getElementById('detailCategory').textContent = lead.category || '—';
  document.getElementById('detailBudget').textContent = lead.answers?.budget || '—';
  document.getElementById('detailTasks').textContent = lead.answers?.tasks || 'Не указаны';
  
  // Контакты
  const emailEl = document.getElementById('detailEmail');
  emailEl.textContent = lead.email || '—';
  const emailBtn = document.getElementById('detailEmailBtn');
  if (lead.email) { emailBtn.href = `mailto:${lead.email}`; emailBtn.style.display = 'inline-flex'; } else emailBtn.style.display = 'none';

  const tgEl = document.getElementById('detailTelegram');
  tgEl.textContent = lead.telegram || '—';
  const tgBtn = document.getElementById('detailTgBtn');
  if (lead.telegram) { tgBtn.href = `https://t.me/${lead.telegram.replace('@', '')}`; tgBtn.style.display = 'inline-flex'; } else tgBtn.style.display = 'none';

  // Заметки
  document.getElementById('detailNotes').value = lead.notes || '';

  // Теги
  renderTags(lead.tags || []);

  document.getElementById('leadDetailModal').style.display = 'flex';
};

function renderTags(tags) {
  const container = document.getElementById('detailTags');
  container.innerHTML = '';
  tags.forEach(tag => {
    const span = document.createElement('span');
    span.className = 'status-badge';
    span.style.background = 'var(--accent-soft)';
    span.style.color = 'var(--accent)';
    span.style.border = '1px solid var(--accent-glow)';
    span.textContent = tag + ' ×';
    span.onclick = () => removeTag(tag);
    container.appendChild(span);
  });
}

// Сохранение заметок
document.getElementById('saveNotesBtn').addEventListener('click', async () => {
  const notes = document.getElementById('detailNotes').value;
  await supabaseClient.from('leads').update({ notes }).eq('id', currentLeadId);
  const lead = allLeads.find(l => l.id === currentLeadId);
  if (lead) lead.notes = notes;
  showToast('Заметка сохранена', 'success');
});

// Добавление тега
document.getElementById('newTagInput').addEventListener('keypress', async (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const val = e.target.value.trim();
    if (!val) return;
    const lead = allLeads.find(l => l.id === currentLeadId);
    const newTags = [...(lead.tags || []), val];
    await supabaseClient.from('leads').update({ tags: newTags }).eq('id', currentLeadId);
    lead.tags = newTags;
    renderTags(newTags);
    e.target.value = '';
  }
});

async function removeTag(tag) {
  const lead = allLeads.find(l => l.id === currentLeadId);
  const newTags = (lead.tags || []).filter(t => t !== tag);
  await supabaseClient.from('leads').update({ tags: newTags }).eq('id', currentLeadId);
  lead.tags = newTags;
  renderTags(newTags);
}

// Шаблон ответа
document.getElementById('copyNotesBtn').addEventListener('click', () => {
  const text = `Привет! Спасибо за заявку на подбор техники KRYO-JAX.\n\nВы указали бюджет ${document.getElementById('detailBudget').textContent}.\nУточните, пожалуйста, пару деталей:`;
  navigator.clipboard.writeText(text).then(() => {
    showToast('Шаблон скопирован в буфер', 'success');
  });
});

// Массовое выделение
document.getElementById('selectAllCheckbox').addEventListener('change', (e) => {
  const checkboxes = document.querySelectorAll('.lead-checkbox');
  checkboxes.forEach(cb => {
    cb.checked = e.target.checked;
    const id = parseInt(cb.dataset.id);
    if (e.target.checked) selectedLeads.add(id); else selectedLeads.delete(id);
  });
  document.getElementById('adminDeleteSelectedBtn').style.display = selectedLeads.size > 0 ? 'inline-block' : 'none';
});

// Массовое удаление
document.getElementById('adminDeleteSelectedBtn').addEventListener('click', async () => {
  if (!confirm(`Вы уверены, что хотите удалить ${selectedLeads.size} заявок?`)) return;
  const ids = Array.from(selectedLeads);
  const { error } = await supabaseClient.from('leads').delete().in('id', ids);
  if (error) return showToast('Ошибка: ' + error.message, 'error');
  
  allLeads = allLeads.filter(l => !selectedLeads.has(l.id));
  selectedLeads.clear();
  renderAdminTable();
  updateDashboard();
  showToast('Удалено', 'success');
});

// Экспорт
document.getElementById('adminExportBtn').addEventListener('click', () => {
  if (allLeads.length === 0) return showToast('Нет данных', 'error');
  const headers = ['Дата', 'Устройство', 'Бюджет', 'Задачи', 'Email', 'Telegram', 'Статус'];
  const rows = allLeads.map(lead => [
    new Date(lead.created_at).toLocaleString('ru-RU'), lead.category || '', lead.answers?.budget || '',
    (lead.answers?.tasks || '').replace(/"/g, '""'), lead.email || '', lead.telegram || '', lead.status || 'new'
  ]);
  let csvContent = '\uFEFF' + headers.join(';') + '\n';
  rows.forEach(row => { csvContent += row.map(cell => `"${cell}"`).join(';') + '\n'; });
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `leads.csv`; link.click();
});

// Фильтры
document.getElementById('adminSearchInput').addEventListener('input', renderAdminTable);
document.getElementById('adminStatusFilter').addEventListener('change', renderAdminTable);
document.getElementById('adminDateFilter').addEventListener('change', renderAdminTable);
document.getElementById('adminRefreshBtn').addEventListener('click', loadAdminLeads);

// Тема админки
document.getElementById('adminThemeToggle').addEventListener('click', () => {
  document.body.classList.toggle('admin-light');
});

// ==========================================
// 8. REALTIME (УВЕДОМЛЕНИЯ О НОВЫХ ЗАЯВКАХ)
// ==========================================
function setupRealtime() {
  if (realtimeSubscription) supabaseClient.removeSubscription(realtimeSubscription);
  
  realtimeSubscription = supabaseClient
    .channel('public:leads')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'leads' }, payload => {
      allLeads.unshift(payload.new);
      renderAdminTable();
      updateDashboard();
      showToast('🔔 Новая заявка!', 'info');
      notificationSound.play().catch(e => console.log('Звук заблокирован'));
    })
    .subscribe();
}
