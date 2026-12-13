let allLeads = [];
let currentLeadId = null;
let isRegisterMode = false;

document.addEventListener('DOMContentLoaded', async () => {
  const authForm = document.getElementById('adminAuthForm');
  if (authForm) {
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adminEmail').value;
      const password = document.getElementById('adminPassword').value;
      const msg = document.getElementById('adminLoginMsg');
      msg.textContent = 'Загрузка...'; msg.className = 'form-msg';
      try {
        if (isRegisterMode) {
          const { error } = await supabaseClient.auth.signUp({ email, password });
          if (error) throw error;
          msg.textContent = 'Успешно! Войдите.'; msg.className = 'form-msg ok'; setTimeout(() => switchAuthTab('login'), 1500);
        } else {
          const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
          if (error) throw error;
          document.getElementById('loginModal').style.display = 'none';
          document.getElementById('mainSite').style.display = 'none';
          document.getElementById('adminApp').style.display = 'flex';
          loadAdminLeads();
        }
      } catch (error) { msg.textContent = error.message === 'Invalid login credentials' ? 'Неверный email или пароль' : error.message; msg.className = 'form-msg err'; }
    });
  }

  document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => { await supabaseClient.auth.signOut(); document.getElementById('adminApp').style.display = 'none'; document.getElementById('mainSite').style.display = 'block'; });
  document.getElementById('adminRefreshBtn')?.addEventListener('click', loadAdminLeads);
  document.getElementById('adminExportBtn')?.addEventListener('click', exportToCSV);
  document.getElementById('adminSearchInput')?.addEventListener('input', renderAdminTable);
  document.getElementById('viewTableBtn')?.addEventListener('click', () => switchView('table'));
  document.getElementById('viewKanbanBtn')?.addEventListener('click', () => switchView('kanban'));
  document.getElementById('viewReviewsBtn')?.addEventListener('click', () => switchView('reviews'));

  const addLeadForm = document.getElementById('addLeadForm');
  if (addLeadForm) {
    addLeadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.getElementById('addLeadStatus').value;
      const category = document.getElementById('addCategory').value;
      const budget = document.getElementById('addBudget').value;
      const tasks = document.getElementById('addTasks').value;
      const email = document.getElementById('addEmail').value;
      const telegram = document.getElementById('addTelegram').value;
      const { error } = await supabaseClient.from('leads').insert([{ category, answers: { budget, tasks }, email, telegram, status }]);
      if (error) return alert('Ошибка: ' + error.message);
      document.getElementById('addLeadModal').style.display = 'none';
      addLeadForm.reset();
      loadAdminLeads();
    });
  }
});

window.switchAuthTab = function(mode) {
  isRegisterMode = mode === 'register';
  document.getElementById('authModalTitle').textContent = isRegisterMode ? 'Регистрация' : 'Вход';
  document.getElementById('adminAuthBtn').textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  document.getElementById('tabRegister').style.borderBottomColor = isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabRegister').style.color = isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
  document.getElementById('tabLogin').style.borderBottomColor = !isRegisterMode ? 'var(--accent)' : 'transparent';
  document.getElementById('tabLogin').style.color = !isRegisterMode ? 'var(--accent)' : 'var(--text-muted)';
};

async function loadAdminLeads() {
  const body = document.getElementById('adminLeadsBody');
  body.innerHTML = '<tr><td colspan="6" style="text-align:center;">Загрузка...</td></tr>';
  const { data, error } = await supabaseClient.from('leads').select('*').order('created_at', { ascending: false });
  if (error) { body.innerHTML = `<tr><td colspan="6" style="text-align:center; color: red;">Ошибка: ${error.message}</td></tr>`; return; }
  allLeads = data || [];
  renderAdminTable(); renderKanban(); updateDashboard();
  loadAdminReviews();
}

window.switchView = function(view) {
  const tableView = document.getElementById('tableView');
  const kanbanView = document.getElementById('kanbanView');
  const reviewsView = document.getElementById('reviewsView');
  const viewTableBtn = document.getElementById('viewTableBtn');
  const viewKanbanBtn = document.getElementById('viewKanbanBtn');
  const viewReviewsBtn = document.getElementById('viewReviewsBtn');
  const adminDashboard = document.getElementById('adminDashboard');
  const adminControls = document.getElementById('adminControls');

  tableView.style.display = 'none'; kanbanView.style.display = 'none'; reviewsView.style.display = 'none';
  viewTableBtn.classList.remove('active'); viewKanbanBtn.classList.remove('active'); viewReviewsBtn.classList.remove('active');

  if (view === 'table') { tableView.style.display = 'block'; adminDashboard.style.display = 'grid'; adminControls.style.display = 'flex'; viewTableBtn.classList.add('active'); }
  else if (view === 'kanban') { kanbanView.style.display = 'flex'; adminDashboard.style.display = 'grid'; adminControls.style.display = 'flex'; viewKanbanBtn.classList.add('active'); }
  else if (view === 'reviews') { reviewsView.style.display = 'block'; adminDashboard.style.display = 'none'; adminControls.style.display = 'none'; viewReviewsBtn.classList.add('active'); loadAdminReviews(); }
};

function renderAdminTable() {
  const body = document.getElementById('adminLeadsBody');
  const searchQuery = document.getElementById('adminSearchInput')?.value.toLowerCase() || '';
  const filtered = allLeads.filter(lead => (lead.email && lead.email.toLowerCase().includes(searchQuery)) || (lead.telegram && lead.telegram.toLowerCase().includes(searchQuery)) || (lead.answers?.tasks && lead.answers.tasks.toLowerCase().includes(searchQuery)));
  if (filtered.length === 0) { body.innerHTML = '<tr><td colspan="6" style="text-align:center;">Нет заявок</td></tr>'; return; }
  body.innerHTML = '';
  filtered.forEach(lead => {
    const tr = document.createElement('tr');
    const status = lead.status || 'new';
    tr.innerHTML = `
      <td data-label="Дата">${new Date(lead.created_at).toLocaleDateString('ru-RU')}</td>
      <td data-label="Устройство">${(lead.category || '—').toUpperCase()}</td>
      <td data-label="Бюджет">${lead.answers?.budget || '—'}</td>
      <td data-label="Контакты">${lead.email || '—'}<br><span style="color:var(--tg-color);">${lead.telegram || '—'}</span></td>
      <td data-label="Статус"><select onchange="updateAdminStatus(${lead.id}, this.value)" style="background: transparent; border: 1px solid var(--border); color: var(--text-main); padding: 4px; border-radius: 4px;"><option value="new" ${status === 'new' ? 'selected' : ''}>Новая</option><option value="in_progress" ${status === 'in_progress' ? 'selected' : ''}>В работе</option><option value="done" ${status === 'done' ? 'selected' : ''}>Завершена</option></select></td>
      <td data-label="Действия"><button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px;" onclick="openDrawer(${lead.id})">Детали</button></td>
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
  if (badge) { if (newCount > 0) { badge.textContent = `${newCount} новых`; badge.style.display = 'inline-block'; } else { badge.style.display = 'none'; } }
}

function renderKanban() {
  const cols = { 'new': document.getElementById('kanban-new'), 'in_progress': document.getElementById('kanban-in_progress'), 'done': document.getElementById('kanban-done') };
  Object.values(cols).forEach(col => { if(col) col.innerHTML = ''; });
  let counts = { 'new': 0, 'in_progress': 0, 'done': 0 };
  allLeads.forEach(lead => {
    let status = lead.status || 'new';
    if (!cols[status]) status = 'new';
    counts[status]++;
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.draggable = true;
    card.dataset.id = lead.id;
    const daysOld = (new Date() - new Date(lead.created_at)) / (1000 * 60 * 60 * 24);
    if (daysOld > 3 && status !== 'done') card.classList.add('overdue');
    const initial = lead.email ? lead.email[0].toUpperCase() : (lead.telegram ? lead.telegram[1].toUpperCase() : '?');
    card.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', lead.id); card.classList.add('dragging'); });
    card.addEventListener('dragend', () => { card.classList.remove('dragging'); document.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over')); });
    card.innerHTML = `
      <div class="kanban-card-header"><div class="kanban-avatar">${initial}</div><div class="kanban-budget">${lead.answers?.budget || '—'}</div></div>
      <div class="kanban-category">${(lead.category || '—').toUpperCase()}</div>
      <div class="kanban-card-info">${lead.email ? `<span class="kanban-tag">✉️ ${lead.email.substring(0, 15)}...</span>` : ''}${lead.telegram ? `<span class="kanban-tag">✈️ ${lead.telegram}</span>` : ''}</div>
      <div class="kanban-card-footer"><span class="kanban-card-date">${new Date(lead.created_at).toLocaleDateString('ru-RU')}</span><button class="kanban-btn" onclick="openDrawer(${lead.id})">Открыть</button></div>
    `;
    cols[status].appendChild(card);
  });
  document.getElementById('count-new').textContent = counts['new'];
  document.getElementById('count-in_progress').textContent = counts['in_progress'];
  document.getElementById('count-done').textContent = counts['done'];
}

window.allowDrop = function(ev) { ev.preventDefault(); ev.currentTarget.classList.add('drag-over'); };
window.drop = async function(ev) {
  ev.preventDefault(); ev.currentTarget.classList.remove('drag-over');
  const leadId = ev.dataTransfer.getData('text/plain');
  const newStatus = ev.currentTarget.dataset.status;
  if (!leadId || !newStatus) return;
  const { error } = await supabaseClient.from('leads').update({ status: newStatus }).eq('id', leadId);
  if (error) return alert('Ошибка обновления статуса');
  const lead = allLeads.find(l => l.id == leadId);
  if (lead) lead.status = newStatus;
  renderKanban(); renderAdminTable(); updateDashboard();
};

window.openAddLeadModal = function(status) { document.getElementById('addLeadStatus').value = status; document.getElementById('addLeadModal').style.display = 'flex'; };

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
  if (lead.telegram) { tgBtn.href = `https://t.me/${lead.telegram.replace('@', '')}`; tgBtn.style.display = 'inline-flex'; } else { tgBtn.style.display = 'none'; }
  document.getElementById('drawerOverlay').style.display = 'block';
  document.getElementById('leadDrawer').classList.add('open');
};

window.closeDrawer = function() { document.getElementById('drawerOverlay').style.display = 'none'; document.getElementById('leadDrawer').classList.remove('open'); };

window.copyToClipboard = function(elementId) {
  const text = document.getElementById(elementId).textContent || document.getElementById(elementId).value;
  if (!text || text === '—') return;
  navigator.clipboard.writeText(text).then(() => { const btn = event.target; const originalText = btn.textContent; btn.textContent = 'Скопировано!'; setTimeout(() => btn.textContent = originalText, 2000); });
};

window.updateAdminStatus = async function(id, newStatus) {
  const { error } = await supabaseClient.from('leads').update({ status: newStatus }).eq('id', id);
  if (error) return alert('Ошибка: ' + error.message);
  const lead = allLeads.find(l => l.id === id);
  if (lead) lead.status = newStatus;
  renderKanban(); updateDashboard();
};

function exportToCSV() {
  if (allLeads.length === 0) return alert('Нет данных');
  const headers = ['Дата', 'Устройство', 'Бюджет', 'Задачи', 'Email', 'Telegram', 'Статус'];
  const rows = allLeads.map(lead => [new Date(lead.created_at).toLocaleString('ru-RU'), lead.category || '', lead.answers?.budget || '', (lead.answers?.tasks || '').replace(/"/g, '""'), lead.email || '', lead.telegram || '', lead.status || 'new']);
  let csvContent = '\uFEFF' + headers.join(';') + '\n';
  rows.forEach(row => { csvContent += row.map(cell => `"${cell}"`).join(';') + '\n'; });
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `kryojax_leads.csv`; link.click();
}

// --- АДМИН ОТЗЫВОВ ---
async function loadAdminReviews() {
  const body = document.getElementById('adminReviewsBody');
  if (!body) return;
  body.innerHTML = '<tr><td colspan="5" style="text-align:center;">Загрузка...</td></tr>';
  
  const { data, error } = await supabaseClient.from('reviews').select('*').order('created_at', { ascending: false });
  
  if (error) { body.innerHTML = `<tr><td colspan="5" style="text-align:center; color: red;">Ошибка: ${error.message}</td></tr>`; return; }
  
  body.innerHTML = '';
  if (!data || data.length === 0) {
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;">Нет отзывов</td></tr>';
    return;
  }

  data.forEach(review => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Имя">${review.name}</td>
      <td data-label="Оценка">${'★'.repeat(review.rating)}</td>
      <td data-label="Текст">${review.text}</td>
      <td data-label="Статус">${review.is_approved ? '<span style="color:var(--success)">Одобрен</span>' : '<span style="color:var(--warning)">На модерации</span>'}</td>
      <td data-label="Действия">
        <button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px; color: var(--success);" onclick="approveReview(${review.id})">Одобрить</button>
        <button class="btn btn-outline" style="padding: 4px 8px; font-size: 12px; color: var(--error);" onclick="deleteReview(${review.id})">Удалить</button>
      </td>
    `;
    body.appendChild(tr);
  });
}

window.approveReview = async function(id) {
  const { error } = await supabaseClient.from('reviews').update({ is_approved: true }).eq('id', id);
  if (error) return alert('Ошибка: ' + error.message);
  loadAdminReviews();
  if (typeof window.loadReviews === 'function') window.loadReviews();
};

window.deleteReview = async function(id) {
  if (!confirm('Удалить этот отзыв?')) return;
  const { error } = await supabaseClient.from('reviews').delete().eq('id', id);
  if (error) return alert('Ошибка: ' + error.message);
  loadAdminReviews();
  if (typeof window.loadReviews === 'function') window.loadReviews();
};
