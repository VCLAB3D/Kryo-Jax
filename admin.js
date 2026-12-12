// ==========================================
// 1. ПЕРЕМЕННЫЕ
// ==========================================
let allLeads = [];
let currentLeadId = null;
let isRegisterMode = false;

// ==========================================
// 2. ПРОВЕРКА СЕССИИ ПРИ ЗАГРУЗКЕ (Авто-вход)
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
  // Проверяем, есть ли активная сессия в Supabase
  const { data: { session } } = await supabaseClient.auth.getSession();
  
  if (session) {
    // Если сессия есть, сразу открываем админку
    document.getElementById('mainSite').style.display = 'none';
    document.getElementById('adminApp').style.display = 'flex';
    loadAdminLeads();
  }

  // Обработка формы входа
  const authForm = document.getElementById('adminAuthForm');
  if (authForm) {
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adminEmail').value;
      const password = document.getElementById('adminPassword').value;
      const msg = document.getElementById('adminLoginMsg');

      msg.textContent = 'Загрузка...';
      msg.className = 'form-msg';

      try {
        if (isRegisterMode) {
          const { error } = await supabaseClient.auth.signUp({ email, password });
          if (error) throw error;
          msg.textContent = 'Успешно! Теперь вы можете войти.';
          msg.className = 'form-msg ok';
          setTimeout(() => switchAuthTab('login'), 1500);
        } else {
          const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
          if (error) throw error;
          document.getElementById('loginModal').style.display = 'none';
          
          // Открываем админку после входа
          document.getElementById('mainSite').style.display = 'none';
          document.getElementById('adminApp').style.display = 'flex';
          loadAdminLeads();
        }
      } catch (error) {
        msg.textContent = error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message;
        msg.className = 'form-msg err';
      }
    });
  }

  // Кнопка Выход
  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await supabaseClient.auth.signOut();
      document.getElementById('adminApp').style.display = 'none';
      document.getElementById('mainSite').style.display = 'block';
    });
  }

  // Кнопки
  document.getElementById('adminRefreshBtn')?.addEventListener('click', loadAdminLeads);
  document.getElementById('adminExportBtn')?.addEventListener('click', exportToCSV);
  document.getElementById('adminSearchInput')?.addEventListener('input', renderAdminTable);
  document.getElementById('viewTableBtn')?.addEventListener('click', () => switchView('table'));
  document.getElementById('viewKanbanBtn')?.addEventListener('click', () => switchView('kanban'));
});

// ==========================================
// 3. ПЕРЕКЛЮЧЕНИЕ ВХОДА/РЕГИСТРАЦИИ
// ==========================================
window.switchAuthTab = function(mode) {
  isRegisterMode = mode === 'register';
  const title = document.getElementById('authModalTitle');
  const btn = document.getElementById('adminAuthBtn');
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');

  if (title) title.textContent = isRegisterMode ? 'Регистрация' : 'Вход в админку';
  if (btn) btn.textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  
  if (tabRegister && tabLogin) {
    tabRegister.style.borderBottomColor = isRegisterMode ? 'var(--accent)' : 'transparent';
    tabRegister.style.color = isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
    tabLogin.style.borderBottomColor = !isRegisterMode ? 'var(--accent)' : 'transparent';
    tabLogin.style.color = !isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
  }
};

// ==========================================
// 4. ЗАГРУЗКА И РЕНДЕР
// ==========================================
async function loadAdminLeads() {
  const body = document.getElementById('adminLeadsBody');
  body.innerHTML = '<tr><td colspan="6" style="text-align:center;">Загрузка...</td></tr>';
  
  const { data, error } = await supabaseClient.from('leads').select('*').order('created_at', { ascending: false });
  
  if (error) {
    body.innerHTML = `<tr><td colspan="6" style="text-align:center; color: red;">Ошибка: ${error.message}</td></tr>`;
    return;
  }
  
  allLeads = data || [];
  renderAdminTable();
  renderKanban();
  updateDashboard();
}

window.switchView = function(view) {
  const tableView = document.getElementById('tableView');
  const kanbanView = document.getElementById('kanbanView');
  const viewTableBtn = document.getElementById('viewTableBtn');
  const viewKanbanBtn = document.getElementById('viewKanbanBtn');

  if (view === 'table') {
    tableView.style.display = 'block';
    kanbanView.style.display = 'none';
    viewTableBtn.classList.add('active');
    viewKanbanBtn.classList.remove('active');
  } else {
    tableView.style.display = 'none';
    kanbanView.style.display = 'flex';
    viewTableBtn.classList.remove('active');
    viewKanbanBtn.classList.add('active');
  }
};

function renderAdminTable() {
  const body = document.getElementById('adminLeadsBody');
  const searchQuery = document.getElementById('adminSearchInput')?.value.toLowerCase() || '';

  const filtered = allLeads.filter(lead => {
    return (lead.email && lead.email.toLowerCase().includes(searchQuery)) ||
           (lead.telegram && lead.telegram.toLowerCase().includes(searchQuery)) ||
           (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchQuery));
  });

  if (filtered.length === 0) {
    body.innerHTML = '<tr><td colspan="6" style="text-align:center;">Нет заявок</td></tr>';
    return;
  }

  body.innerHTML = '';
  filtered.forEach(lead => {
    const tr = document.createElement('tr');
    const status = lead.status || 'new';
    tr.innerHTML = `
      <td data-label="Дата">${new Date(lead.created_at).toLocaleDateString('ru-RU')}</td>
      <td data-label="Устройство">${(lead.category || '—').toUpperCase()}</td>
      <td data-label="Бюджет">${lead.answers?.budget || '—'}</td>
      <td data-label="Контакты">${lead.email || '—'}<br><span style="color:var(--tg-color);">${lead.telegram || '—'}</span></td>
      <td data-label="Статус">
        <select onchange="updateAdminStatus(${lead.id}, this.value)" style="background: transparent; border: 1px solid var(--border); color: var(--text-main); padding: 4px; border-radius: 4px;">
          <option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option>
          <option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option>
          <option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option>
        </select>
      </td>
      <td data-label="Действия"><button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px;" onclick="openDrawer(${lead.id})">Детали</button></td>
    `;
    body.appendChild(tr);
  });
}

// ==========================================
// 5. КАНБАН И DRAG & DROP
// ==========================================
function renderKanban() {
  const cols = {
    'new': document.getElementById('kanban-new'),
    'in_progress': document.getElementById('kanban-in_progress'),
    'done': document.getElementById('kanban-done')
  };

  Object.values(cols).forEach(col => { if(col) col.innerHTML = ''; });

  allLeads.forEach(lead => {
    let status = lead.status || 'new';
    if (status !== 'new' && status !== 'in_progress' && status !== 'done') status = 'new'; // Защита от пустых статусов
    if (!cols[status]) return;

    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.draggable = true;
    card.dataset.id = lead.id;
    
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', lead.id);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });

    card.innerHTML = `
      <div class="kanban-card-title">${(lead.category || '—').toUpperCase()}</div>
      <div class="kanban-card-info">${lead.answers?.budget || '—'} | ${lead.email || lead.telegram || 'Нет контактов'}</div>
      <div class="kanban-card-footer">
        <span class="kanban-card-date">${new Date(lead.created_at).toLocaleDateString('ru-RU')}</span>
        <button class="kanban-btn" onclick="openDrawer(${lead.id})">Открыть</button>
      </div>
    `;
    cols[status].appendChild(card);
  });
}

window.allowDrop = function(ev) {
  ev.preventDefault();
};

window.drop = async function(ev) {
  ev.preventDefault();
  const leadId = ev.dataTransfer.getData('text/plain');
  const newStatus = ev.currentTarget.dataset.status;

  if (!leadId || !newStatus) return;

  // Обновляем в базе
  const { error } = await supabaseClient.from('leads').update({ status: newStatus }).eq('id', leadId);
  if (error) return alert('Ошибка обновления статуса');

  // Обновляем локально
  const lead = allLeads.find(l => l.id == leadId);
  if (lead) lead.status = newStatus;

  renderKanban();
  renderAdminTable();
  updateDashboard();
};

// ==========================================
// 6. DRAWER (Выезжающая панель)
// ==========================================
window.openDrawer = function(id) {
  const lead = allLeads.find(l => l.id === id);
  if (!lead) return;
  currentLeadId = id;

  document.getElementById('drawerLeadId').textContent = `#${id}`;
  document.getElementById('drawerCategory').textContent = lead.category || '—';
  document.getElementById('drawerBudget').textContent = lead.answers?.budget || '—';
  document.getElementById('drawerTasks').textContent = lead.answers?.tasks || 'Не указаны';
  
  document.getElementById('drawerEmail').textContent = lead.email || '—';
  document.getElementById('drawerTelegram').textContent = lead.telegram || '—';

  const tgBtn = document.getElementById('drawerTgBtn');
  if (lead.telegram) {
    tgBtn.href = `https://t.me/${lead.telegram.replace('@', '')}`;
    tgBtn.style.display = 'inline-flex';
  } else {
    tgBtn.style.display = 'none';
  }

  const template = `Привет! Спасибо за заявку на KRYO-JAX.\nУстройство: ${lead.category}\nБюджет: ${lead.answers?.budget}\nУточните, пожалуйста, пару деталей:`;
  document.getElementById('drawerTemplate').value = template;

  document.getElementById('drawerOverlay').style.display = 'block';
  document.getElementById('leadDrawer').classList.add('open');
};

window.closeDrawer = function() {
  document.getElementById('drawerOverlay').style.display = 'none';
  document.getElementById('leadDrawer').classList.remove('open');
};

window.copyToClipboard = function(elementId) {
  const text = document.getElementById(elementId).textContent || document.getElementById(elementId).value;
  if (!text || text === '—') return;
  
  navigator.clipboard.writeText(text).then(() => {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = 'Скопировано!';
    setTimeout(() => btn.textContent = originalText, 2000);
  });
};

// ==========================================
// 7. ЭКСПОРТ В CSV
// ==========================================
function exportToCSV() {
  if (allLeads.length === 0) return alert('Нет данных для экспорта');
  
  const headers = ['Дата', 'Устройство', 'Бюджет', 'Задачи', 'Email', 'Telegram', 'Статус'];
  const rows = allLeads.map(lead => [
    new Date(lead.created_at).toLocaleString('ru-RU'), 
    lead.category || '', 
    lead.answers?.budget || '',
    (lead.answers?.tasks || '').replace(/"/g, '""'), 
    lead.email || '', 
    lead.telegram || '', 
    lead.status || 'new'
  ]);
  
  let csvContent = '\uFEFF' + headers.join(';') + '\n';
  rows.forEach(row => { 
    csvContent += row.map(cell => `"${cell}"`).join(';') + '\n'; 
  });
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a'); 
  link.href = URL.createObjectURL(blob); 
  link.download = `kryojax_leads_${new Date().toISOString().split('T')[0]}.csv`; 
  link.click();
}

// ==========================================
// 8. ОБНОВЛЕНИЕ СТАТУСА ИЗ ТАБЛИЦЫ
// ==========================================
window.updateAdminStatus = async function(id, newStatus) {
  const { error } = await supabaseClient.from('leads').update({ status: newStatus }).eq('id', id);
  if (error) return alert('Ошибка: ' + error.message);
  
  const lead = allLeads.find(l => l.id === id);
  if (lead) lead.status = newStatus;
  
  renderKanban();
  updateDashboard();
};
