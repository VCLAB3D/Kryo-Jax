// ==========================================
// 1. ЛОГИКА АДМИНКИ
// ==========================================
let allLeads = [];
let currentLeadId = null;
let isRegisterMode = false;

window.switchAuthTab = function(mode) {
  isRegisterMode = mode === 'register';
  document.getElementById('authModalTitle').textContent = isRegisterMode ? 'Регистрация' : 'Вход в админку';
  document.getElementById('adminAuthBtn').textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  document.getElementById('tabRegister').style.borderBottomColor = isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabRegister').style.color = isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
  document.getElementById('tabLogin').style.borderBottomColor = !isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabLogin').style.color = !isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
};

document.addEventListener('DOMContentLoaded', () => {
  const trigger = document.getElementById('adminTrigger');
  if (trigger) {
    trigger.addEventListener('click', () => {
      document.getElementById('loginModal').style.display = 'flex';
    });
  }

  const authForm = document.getElementById('adminAuthForm');
  if (authForm) {
    authForm.addEventListener('submit', async (e) => {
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
  }

  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await supabaseClient.auth.signOut();
      document.getElementById('adminApp').style.display = 'none';
      document.getElementById('mainSite').style.display = 'block';
    });
  }
});

function openAdminPanel() {
  document.getElementById('mainSite').style.display = 'none';
  document.getElementById('adminApp').style.display = 'flex';
  loadAdminLeads();
}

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
  updateDashboard();
}

function renderAdminTable() {
  const body = document.getElementById('adminLeadsBody');
  const searchQuery = document.getElementById('adminSearchInput').value.toLowerCase();
  const statusFilter = document.getElementById('adminStatusFilter').value;

  const filtered = allLeads.filter(lead => {
    const textMatch = (lead.email && lead.email.toLowerCase().includes(searchQuery)) ||
                      (lead.telegram && lead.telegram.toLowerCase().includes(searchQuery)) ||
                      (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchQuery));
    const statusMatch = statusFilter === 'all' || (lead.status || 'new') === statusFilter;
    return textMatch && statusMatch;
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
      <td>${new Date(lead.created_at).toLocaleDateString('ru-RU')}</td>
      <td>${(lead.category || '—').toUpperCase()}</td>
      <td>${lead.answers?.budget || '—'}</td>
      <td>${lead.email || '—'}<br><span style="color:var(--tg-color);">${lead.telegram || '—'}</span></td>
      <td>
        <select onchange="updateAdminStatus(${lead.id}, this.value)" style="background: transparent; border: 1px solid var(--border); color: var(--text-main); padding: 4px; border-radius: 4px;">
          <option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option>
          <option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option>
          <option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option>
        </select>
      </td>
      <td><button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px;" onclick="openLeadDetail(${lead.id})">Детали</button></td>
    `;
    body.appendChild(tr);
  });
}

function updateDashboard() {
  const total = allLeads.length;
  const newCount = allLeads.filter(l => !l.status || l.status === 'new').length;
  const progressCount = allLeads.filter(l => l.status === 'in_progress').length;
  const doneCount = allLeads.filter(l => l.status === 'done').length;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statNew').textContent = newCount;
  document.getElementById('statProgress').textContent = progressCount;
  document.getElementById('statDone').textContent = doneCount;

  const badge = document.getElementById('newBadge');
  if (newCount > 0) {
    badge.textContent = `${newCount} новых`;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

window.updateAdminStatus = async function(id, newStatus) {
  await supabaseClient.from('leads').update({ status: newStatus }).eq('id', id);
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
  document.getElementById('detailEmail').textContent = lead.email || '—';
  document.getElementById('detailTelegram').textContent = lead.telegram || '—';

  const tgBtn = document.getElementById('detailTgBtn');
  if (lead.telegram) {
    tgBtn.href = `https://t.me/${lead.telegram.replace('@', '')}`;
    tgBtn.style.display = 'inline-flex';
  } else tgBtn.style.display = 'none';

  document.getElementById('leadDetailModal').style.display = 'flex';
};

window.copyTemplate = function() {
  const text = `Привет! Спасибо за заявку на KRYO-JAX. Уточните пару деталей:`;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('copyNotesBtn');
    btn.textContent = 'Скопировано!';
    setTimeout(() => btn.textContent = 'Шаблон ответа', 2000);
  });
};

document.getElementById('adminSearchInput')?.addEventListener('input', renderAdminTable);
document.getElementById('adminStatusFilter')?.addEventListener('change', renderAdminTable);
document.getElementById('adminRefreshBtn')?.addEventListener('click', loadAdminLeads);

document.getElementById('adminExportBtn')?.addEventListener('click', () => {
  if (allLeads.length === 0) return alert('Нет данных');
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
