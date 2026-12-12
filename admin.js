// ==========================================
// 1. НАСТРОЙКИ SUPABASE
// ==========================================
const SUPABASE_URL = 'https://gkxkuzduoceuqziylexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3dbLo6E1IMSvlGQlrVHGtA_Y181pOvB';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let allLeads = []; // Массив для хранения заявок

// ==========================================
// 2. АВТОРИЗАЦИЯ
// ==========================================
const loginScreen = document.getElementById('loginScreen');
const adminScreen = document.getElementById('adminScreen');
const loginForm = document.getElementById('loginForm');
const loginMsg = document.getElementById('loginMsg');

// Проверка сессии при загрузке
async function checkSession() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) {
    showAdmin();
  } else {
    showLogin();
  }
}

function showAdmin() {
  loginScreen.style.display = 'none';
  adminScreen.style.display = 'block';
  loadLeads(); // Загружаем данные
}

function showLogin() {
  loginScreen.style.display = 'flex';
  adminScreen.style.display = 'none';
}

// Обработка входа
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');
    
    btn.textContent = 'Вход...';
    btn.disabled = true;
    loginMsg.textContent = '';

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      loginMsg.textContent = 'Ошибка: ' + (error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message);
      loginMsg.className = 'form-msg err';
      btn.textContent = 'Войти';
      btn.disabled = false;
    } else {
      showAdmin();
    }
  });
}

// Выход
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  showLogin();
});

// ==========================================
// 3. ЗАГРУЗКА И ОТОБРАЖЕНИЕ ДАННЫХ
// ==========================================
const leadsBody = document.getElementById('leadsBody');
const loadingIndicator = document.getElementById('loadingIndicator');
const emptyState = document.getElementById('emptyState');
const leadsTable = document.getElementById('leadsTable');
const totalCount = document.getElementById('totalCount');

async function loadLeads() {
  loadingIndicator.style.display = 'block';
  leadsTable.style.display = 'none';
  emptyState.style.display = 'none';

  const { data, error } = await supabaseClient
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  loadingIndicator.style.display = 'none';

  if (error) {
    alert('Ошибка загрузки данных: ' + error.message);
    return;
  }

  allLeads = data || [];
  totalCount.textContent = `${allLeads.length} заявок`;
  renderTable();
}

function getStatusName(status) {
  const map = {
    'new': 'Новая',
    'in_progress': 'В работе',
    'done': 'Завершена',
    'rejected': 'Отклонена'
  };
  return map[status] || status || 'Новая';
}

function renderTable() {
  leadsBody.innerHTML = '';
  
  // Фильтрация и сортировка
  const searchText = document.getElementById('searchInput').value.toLowerCase();
  const statusFilter = document.getElementById('statusFilter').value;
  const sortOrder = document.getElementById('sortSelect').value;

  let filtered = allLeads.filter(lead => {
    const matchSearch = 
      (lead.email && lead.email.toLowerCase().includes(searchText)) ||
      (lead.telegram && lead.telegram.toLowerCase().includes(searchText)) ||
      (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchText));
    
    const leadStatus = lead.status || 'new';
    const matchStatus = statusFilter === 'all' || leadStatus === statusFilter;
    
    return matchSearch && matchStatus;
  });

  // Сортировка
  filtered.sort((a, b) => {
    const dateA = new Date(a.created_at).getTime();
    const dateB = new Date(b.created_at).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    leadsTable.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  leadsTable.style.display = 'table';

  filtered.forEach(lead => {
    const tr = document.createElement('tr');
    const date = new Date(lead.created_at).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
    const status = lead.status || 'new';
    
    // Безопасный вывод данных
    const email = lead.email || '—';
    const telegram = lead.telegram || '—';
    const category = lead.category || '—';
    const budget = lead.answers?.budget || '—';

    tr.innerHTML = `
      <td data-label="Дата">${date}</td>
      <td data-label="Устройство">${category.toUpperCase()}</td>
      <td data-label="Бюджет">${budget}</td>
      <td data-label="Контакты">
        <div style="font-size: 13px;">${email}</div>
        <div style="font-size: 13px; color: var(--tg-color);">${telegram}</div>
      </td>
      <td data-label="Статус">
        <select class="status-select" onchange="updateStatus(${lead.id}, this.value)">
          <option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option>
          <option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option>
          <option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option>
          <option value="rejected" ${status === 'rejected' ? 'selected' : ''}>Отклонена</option>
        </select>
      </td>
      <td data-label="Действия">
        <div class="action-btns">
          <button class="btn-sm" onclick="openModal(${lead.id})">Просмотр</button>
          <button class="btn-sm danger" onclick="deleteLead(${lead.id})">Удалить</button>
        </div>
      </td>
    `;
    leadsBody.appendChild(tr);
  });
}

// Слушатели фильтров
document.getElementById('searchInput').addEventListener('input', renderTable);
document.getElementById('statusFilter').addEventListener('change', renderTable);
document.getElementById('sortSelect').addEventListener('change', renderTable);
document.getElementById('refreshBtn').addEventListener('click', loadLeads);

// ==========================================
// 4. ОБНОВЛЕНИЕ СТАТУСА
// ==========================================
window.updateStatus = async function(id, newStatus) {
  const { error } = await supabaseClient
    .from('leads')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) {
    alert('Ошибка обновления статуса: ' + error.message);
  } else {
    // Обновляем локальный массив
    const lead = allLeads.find(l => l.id === id);
    if (lead) lead.status = newStatus;
  }
};

// ==========================================
// 5. МОДАЛЬНОЕ ОКНО
// ==========================================
const modalOverlay = document.getElementById('modalOverlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');

window.openModal = function(id) {
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return;

  document.getElementById('detailDate').textContent = new Date(lead.created_at).toLocaleString('ru-RU');
  document.getElementById('detailCategory').textContent = lead.category || '—';
  document.getElementById('detailBudget').textContent = lead.answers?.budget || '—';
  document.getElementById('detailTasks').textContent = lead.answers?.tasks || 'Не указаны';
  document.getElementById('detailEmail').textContent = lead.email || '—';
  document.getElementById('detailTelegram').textContent = lead.telegram || '—';

  // Настройка кнопки Telegram
  const tgBtn = document.getElementById('modalTgBtn');
  if (lead.telegram && lead.telegram !== '—') {
    const username = lead.telegram.replace('@', '');
    tgBtn.href = `https://t.me/${username}`;
    tgBtn.style.display = 'inline-flex';
  } else {
    tgBtn.style.display = 'none';
  }

  modalOverlay.style.display = 'flex';
};

modalCloseBtn.addEventListener('click', () => {
  modalOverlay.style.display = 'none';
});

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) {
    modalOverlay.style.display = 'none';
  }
});

// ==========================================
// 6. УДАЛЕНИЕ
// ==========================================
window.deleteLead = async function(id) {
  if (!confirm('Вы уверены, что хотите удалить эту заявку?')) return;

  const { error } = await supabaseClient
    .from('leads')
    .delete()
    .eq('id', id);

  if (error) {
    alert('Ошибка удаления: ' + error.message);
  } else {
    allLeads = allLeads.filter(l => l.id !== id);
    totalCount.textContent = `${allLeads.length} заявок`;
    renderTable();
  }
};

// ==========================================
// 7. ЭКСПОРТ В CSV
// ==========================================
document.getElementById('exportBtn').addEventListener('click', () => {
  if (allLeads.length === 0) {
    alert('Нет данных для экспорта.');
    return;
  }

  const headers = ['Дата', 'Устройство', 'Бюджет', 'Задачи', 'Email', 'Telegram', 'Статус'];
  const rows = allLeads.map(lead => [
    new Date(lead.created_at).toLocaleString('ru-RU'),
    lead.category || '',
    lead.answers?.budget || '',
    (lead.answers?.tasks || '').replace(/"/g, '""'),
    lead.email || '',
    lead.telegram || '',
    getStatusName(lead.status || 'new')
  ]);

  let csvContent = headers.join(';') + '\n';
  rows.forEach(row => {
    csvContent += row.map(cell => `"${cell}"`).join(';') + '\n';
  });

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // \uFEFF для Excel
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kryojax_leads_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

// ==========================================
// 8. ЗАПУСК
// ==========================================
checkSession();
