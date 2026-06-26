const API = '/api/tasks';
let currentFilter = 'all';

// ─── Utility ──────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const badgeClass = s => ({ pending: 'badge-pending', 'in-progress': 'badge-in-progress', completed: 'badge-completed' }[s] || '');
const fmtDate = iso => new Date(iso).toLocaleString();

function showMsg(id, text, type) {
  const el = $(id);
  el.textContent = text;
  el.className = `msg ${type}`;
  setTimeout(() => (el.textContent = ''), 3000);
}

// ─── FUNCTIONALITY #2 — GET all tasks (RESTful GET /api/tasks) ────────────────
async function loadTasks() {
  const res  = await fetch(API);
  const json = await res.json();
  renderTasks(json.data);
}

function renderTasks(tasks) {
  const filtered = currentFilter === 'all' ? tasks : tasks.filter(t => t.status === currentFilter);
  const list = $('task-list');

  if (filtered.length === 0) {
    list.innerHTML = '<p class="empty">No tasks found.</p>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="task-card ${t.status}" id="card-${t.id}">
      <div class="task-info">
        <div class="task-title">${escHtml(t.title)}</div>
        ${t.description ? `<div class="task-desc">${escHtml(t.description)}</div>` : ''}
        <span class="status-badge ${badgeClass(t.status)}">${t.status}</span>
        <div class="task-meta">Created: ${fmtDate(t.createdAt)}</div>
      </div>
      <div class="task-actions">
        <button class="btn btn-edit"   onclick="openEdit('${t.id}','${escHtml(t.title)}','${escHtml(t.description || '')}','${t.status}')">✏️</button>
        <button class="btn btn-danger" onclick="deleteTask('${t.id}')">🗑️</button>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ─── FUNCTIONALITY #1 — POST new task (RESTful POST /api/tasks) ───────────────
$('task-form').addEventListener('submit', async e => {
  e.preventDefault();
  const title       = $('title').value.trim();
  const description = $('description').value.trim();

  const res  = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  });
  const json = await res.json();

  if (json.success) {
    showMsg('form-msg', '✅ Task added!', 'success');
    $('task-form').reset();
    loadTasks();
  } else {
    showMsg('form-msg', '❌ ' + json.message, 'error');
  }
});

// ─── FUNCTIONALITY #4 — PUT update task ──────────────────────────────────────
function openEdit(id, title, desc, status) {
  $('edit-id').value     = id;
  $('edit-title').value  = title;
  $('edit-desc').value   = desc;
  $('edit-status').value = status;
  $('modal').classList.remove('hidden');
}

function closeModal() { $('modal').classList.add('hidden'); }

async function saveEdit() {
  const id          = $('edit-id').value;
  const title       = $('edit-title').value.trim();
  const description = $('edit-desc').value.trim();
  const status      = $('edit-status').value;

  const res  = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, status }),
  });
  const json = await res.json();

  if (json.success) { closeModal(); loadTasks(); }
}

// ─── FUNCTIONALITY #5 — DELETE task ──────────────────────────────────────────
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  const res  = await fetch(`${API}/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (json.success) loadTasks();
}

// ─── Filter buttons ───────────────────────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    loadTasks();
  });
});

// Close modal on outside click
$('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });

// ─── Init ─────────────────────────────────────────────────────────────────────
loadTasks();
