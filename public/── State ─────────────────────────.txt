/* ── State ────────────────────────────────────────────────────────── */
let allMenu    = [];
let allOrders  = [];
let cart       = {};
let tableNum   = null;
let filterMode = 'all';

/* ── Init ─────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadMenu();
  loadOrders();
  buildTablePicker();
});

/* ── Navigation ───────────────────────────────────────────────────── */
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    if (b.getAttribute('onclick') === `showPage('${name}')`) b.classList.add('active');
  });
  if (name === 'orders')  loadOrders();
  if (name === 'kitchen') loadKitchen();
  if (name === 'order')   renderOrderMenu();
}

/* ── Menu ─────────────────────────────────────────────────────────── */
async function loadMenu() {
  const res  = await fetch('/api/menu');
  const json = await res.json();
  allMenu = json.data;
  renderCategories();
  renderMenu('All');
  renderOrderMenu();
}

function renderCategories() {
  const cats = ['All', ...new Set(allMenu.map(m => m.category))];
  const el = document.getElementById('category-tabs');
  el.innerHTML = cats.map((c, i) =>
    `<button class="cat-btn ${i===0?'active':''}" onclick="renderMenu('${c}', this)">${c}</button>`
  ).join('');
}

function renderMenu(cat, btn) {
  if (btn) {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const items = cat === 'All' ? allMenu : allMenu.filter(m => m.category === cat);
  document.getElementById('menu-grid').innerHTML = items.map(m => `
    <div class="menu-card" onclick="addToCartFromMenu(${m.id})">
      <div class="menu-emoji">${m.emoji}</div>
      <div class="menu-name">${m.name}</div>
      <div class="menu-desc">${m.description}</div>
      <div class="menu-footer">
        <span class="menu-price">$${m.price.toFixed(2)}</span>
        <span class="menu-category">${m.category}</span>
      </div>
    </div>
  `).join('');
}

function addToCartFromMenu(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  renderOrderMenu();
  showToast('Item added to cart');
  showPage('order');
}

/* ── Order Menu List ──────────────────────────────────────────────── */
function renderOrderMenu() {
  document.getElementById('order-menu-list').innerHTML = allMenu.map(m => `
    <div class="order-item">
      <div class="order-item-emoji">${m.emoji}</div>
      <div class="order-item-info">
        <div class="order-item-name">${m.name}</div>
        <div class="order-item-price">$${m.price.toFixed(2)}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="changeQty(${m.id}, -1)">-</button>
        <span class="qty-num" id="qty-${m.id}">${cart[m.id] || 0}</span>
        <button class="qty-btn" onclick="changeQty(${m.id}, 1)">+</button>
      </div>
    </div>
  `).join('');
}

function changeQty(id, delta) {
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (!cart[id]) delete cart[id];
  const el = document.getElementById('qty-' + id);
  if (el) el.textContent = cart[id] || 0;
  renderCart();
}

/* ── Cart ─────────────────────────────────────────────────────────── */
function renderCart() {
  const keys = Object.keys(cart).map(Number);
  const el   = document.getElementById('cart-items');
  const btn  = document.getElementById('submit-btn');
  if (!keys.length) {
    el.innerHTML = '<p class="empty-msg">No items selected yet</p>';
    document.getElementById('cart-total').textContent = '$0.00';
    btn.disabled = true;
    return;
  }
  let total = 0;
  el.innerHTML = keys.map(id => {
    const item = allMenu.find(m => m.id === id);
    const subtotal = item.price * cart[id];
    total += subtotal;
    return `
      <div class="cart-item">
        <div class="cart-item-left">
          <span>${item.emoji}</span>
          <span>${item.name} x ${cart[id]}</span>
        </div>
        <span class="cart-item-price">$${subtotal.toFixed(2)}</span>
      </div>`;
  }).join('');
  document.getElementById('cart-total').textContent = '$' + total.toFixed(2);
  btn.disabled = !tableNum;
}

/* ── Table Picker ─────────────────────────────────────────────────── */
function buildTablePicker() {
  const el = document.getElementById('table-picker');
  el.innerHTML = Array.from({length: 12}, (_, i) => i + 1).map(n =>
    `<button class="table-btn" onclick="selectTable(${n}, this)">${n}</button>`
  ).join('');
}

function selectTable(n, btn) {
  document.querySelectorAll('.table-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  tableNum = n;
  document.getElementById('submit-btn').disabled = Object.keys(cart).length === 0;
}

/* ── Submit Order ─────────────────────────────────────────────────── */
async function submitOrder() {
  if (!tableNum || Object.keys(cart).length === 0) return;
  const items = Object.keys(cart).map(id => {
    const m = allMenu.find(m => m.id === +id);
    return { menuId: m.id, name: m.name, emoji: m.emoji, price: m.price, qty: cart[id] };
  });
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tableNumber: tableNum, items })
  });
  const json = await res.json();
  if (json.success) {
    cart = {}; tableNum = null;
    buildTablePicker();
    renderOrderMenu();
    renderCart();
    allOrders.push(json.data);
    updateBadge();
    showToast('Order placed for Table ' + json.data.tableNumber);
    showPage('orders');
  }
}

/* ── Load & Render Orders ─────────────────────────────────────────── */
async function loadOrders() {
  const res  = await fetch('/api/orders');
  const json = await res.json();
  allOrders  = json.data;
  updateBadge();
  renderOrders();
}

function updateBadge() {
  document.getElementById('order-count').textContent = allOrders.length;
}

function filterOrders(mode, btn) {
  filterMode = mode;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderOrders();
}

function renderOrders() {
  const list = filterMode === 'all' ? allOrders : allOrders.filter(o => o.status === filterMode);
  const el = document.getElementById('orders-list');
  if (!list.length) {
    el.innerHTML = '<p class="empty-msg" style="text-align:center;padding:40px">No orders found</p>';
    return;
  }
  el.innerHTML = list.map(o => `
    <div class="order-row">
      <div class="order-table">${o.tableNumber}<small>Table</small></div>
      <div class="order-items-list">
        ${o.items.map(i => `<div class="item-line">${i.emoji} ${i.name} x ${i.qty}</div>`).join('')}
        <div class="order-time">${timeAgo(o.createdAt)}</div>
      </div>
      <div><span class="badge-status badge-${o.status}">${o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span></div>
      <div class="order-total">$${o.total.toFixed(2)}</div>
      <div class="order-actions">
        <select class="status-select" onchange="updateStatus('${o.id}', this.value)">
          ${['pending','preparing','ready','delivered'].map(s =>
            `<option value="${s}" ${s===o.status?'selected':''}>${s.charAt(0).toUpperCase()+s.slice(1)}</option>`
          ).join('')}
        </select>
        <button class="btn btn-danger btn-sm" onclick="cancelOrder('${o.id}')">Cancel</button>
      </div>
    </div>
  `).join('');
}

/* ── Update Status ────────────────────────────────────────────────── */
async function updateStatus(id, status) {
  const res = await fetch(`/api/orders/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const json = await res.json();
  if (json.success) {
    const idx = allOrders.findIndex(o => o.id === id);
    if (idx !== -1) allOrders[idx].status = status;
    renderOrders();
    showToast('Status updated to ' + status);
  }
}

/* ── Cancel Order ─────────────────────────────────────────────────── */
async function cancelOrder(id) {
  if (!confirm('Cancel this order?')) return;
  const res  = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (json.success) {
    allOrders = allOrders.filter(o => o.id !== id);
    updateBadge();
    renderOrders();
    showToast('Order cancelled');
  }
}

/* ── Kitchen View ─────────────────────────────────────────────────── */
async function loadKitchen() {
  const res  = await fetch('/api/orders');
  const json = await res.json();
  const active = json.data.filter(o => o.status !== 'delivered');
  const el = document.getElementById('kitchen-grid');
  if (!active.length) {
    el.innerHTML = '<p class="empty-msg" style="text-align:center;padding:40px">No active orders</p>';
    return;
  }
  el.innerHTML = active.map(o => `
    <div class="kitchen-card ${o.status}">
      <div class="kitchen-header">
        <div class="kitchen-table">Table ${o.tableNumber}</div>
        <span class="badge-status badge-${o.status}">${o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span>
      </div>
      <div class="kitchen-items">
        ${o.items.map(i => `<div class="kitchen-item"><span>${i.emoji} ${i.name}</span><span>x ${i.qty}</span></div>`).join('')}
      </div>
      <div class="kitchen-actions">
        ${o.status === 'pending'   ? `<button class="btn btn-outline btn-sm" onclick="quickStatus('${o.id}','preparing')">Start Preparing</button>` : ''}
        ${o.status === 'preparing' ? `<button class="btn btn-primary btn-sm" onclick="quickStatus('${o.id}','ready')">Mark Ready</button>` : ''}
        ${o.status === 'ready'     ? `<button class="btn btn-outline btn-sm" onclick="quickStatus('${o.id}','delivered')">Delivered</button>` : ''}
      </div>
    </div>
  `).join('');
}

async function quickStatus(id, status) {
  await fetch(`/api/orders/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  showToast('Order marked as ' + status);
  loadKitchen();
}

/* ── REST API Page ────────────────────────────────────────────────── */
async function testApi(method, path) {
  const res  = await fetch(path, { method });
  const json = await res.json();
  document.getElementById('api-response').style.display = 'block';
  document.getElementById('api-response-label').textContent = `${method} ${path} - ${res.status} OK`;
  document.getElementById('api-response-body').textContent = JSON.stringify(json, null, 2);
}

async function testPostApi() {
  const sampleOrder = {
    tableNumber: 7,
    items: [
      { menuId: 1, name: 'Margherita Pizza', emoji: 'pizza', price: 12.99, qty: 1 },
      { menuId: 11, name: 'Chocolate Lava Cake', emoji: 'cake', price: 6.99, qty: 2 }
    ]
  };
  const res  = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sampleOrder)
  });
  const json = await res.json();
  if (json.success) { allOrders.push(json.data); updateBadge(); }
  document.getElementById('api-response').style.display = 'block';
  document.getElementById('api-response-label').textContent = `POST /api/orders - ${res.status} Created`;
  document.getElementById('api-response-body').textContent = JSON.stringify(json, null, 2);
}

/* ── Helpers ──────────────────────────────────────────────────────── */
function timeAgo(date) {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000);
  if (diff < 60)   return diff + 's ago';
  if (diff < 3600) return Math.floor(diff/60) + 'm ago';
  return Math.floor(diff/3600) + 'h ago';
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}