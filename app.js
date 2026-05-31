// ═══════════════════════════════════════════════════════
//  app.js — Pharmacy System Application Logic
// ═══════════════════════════════════════════════════════

// ── Navigation ───────────────────────────────────────────────
const pageTitles = {
  dashboard: 'Dashboard',
  medicines: 'Medicines',
  suppliers: 'Suppliers',
  sell: 'New Sale',
<<<<<<< HEAD
  transactions: 'Order History',
=======
  transactions: 'Transaction History',
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  sql: 'SQL JOIN Queries',
};

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => {
    if (b.getAttribute('onclick')?.includes(`'${name}'`)) b.classList.add('active');
  });
  document.getElementById('pageTitle').textContent = pageTitles[name] || name;

  // Refresh on navigate
  if (name === 'dashboard')    renderDashboard();
  if (name === 'medicines')    renderMedicines();
  if (name === 'suppliers')    renderSuppliers();
  if (name === 'sell')         renderSellPage();
  if (name === 'transactions') renderTransactions();
  if (name === 'sql')          runSqlJoin(document.querySelector('.sql-tab.active'), 'inner');
}

// ── Clock ────────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const p = n => String(n).padStart(2,'0');
  document.getElementById('clock').textContent =
    `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
}
setInterval(updateClock, 1000);
updateClock();

// ── Toast ────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Modal ────────────────────────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});

// ── Formatters ───────────────────────────────────────────────
const peso = n => `₱${Number(n).toFixed(2)}`;
const nullCell = () => `<span class="null-val">NULL</span>`;
const cell = v => (v === null || v === undefined) ? nullCell() : v;

function statusBadge(s) {
  const cls = { Completed: 'status-completed', Pending: 'status-pending', Refunded: 'status-refunded' };
  return `<span class="status ${cls[s] || ''}">${s}</span>`;
}

// ── API Helpers ──────────────────────────────────────────
async function apiFetch(action, payload = null) {
  const url = `api/api.php?action=${action}`;
  const opts = { method: payload ? 'POST' : 'GET', headers: {} };
  if (payload) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(payload); }
  const res = await fetch(url, opts);
  return res.json();
}

function loadDBFromServer(data) {
  if (!data) return;
  DB.suppliers = data.suppliers || [];
  DB.medicines = data.medicines || [];
  DB.customers = data.customers || [];
  DB.transactions = data.transactions || [];
  // Recompute counters
  DB._supCounter = (DB.suppliers.reduce((m,s)=>Math.max(m,s.supplier_id),0) || 0) + 1;
  DB._medCounter = (DB.medicines.reduce((m,s)=>Math.max(m,s.medicine_id),0) || 0) + 1;
  DB._custCounter = (DB.customers.reduce((m,s)=>Math.max(m,s.customer_id),0) || 0) + 1;
  DB._txnCounter = (DB.transactions.reduce((m,s)=>Math.max(m,s.txn_id),0) || 0) + 1;
}

async function refreshData() {
  try {
    const data = await apiFetch('get_all');
    loadDBFromServer(data);
    // Re-render current active page
    const active = document.querySelector('.page.active')?.id?.replace('page-','') || 'dashboard';
    showPage(active);
  } catch (e) { console.error(e); showToast('❌ Failed to sync with server'); }
}

// ── AUTH ─────────────────────────────────────────────────
window.currentRole = 'guest';
window.currentUser = null;
window.currentCustomerId = null;
window.selectedMedicineId = null;
window.isAuth = false;

// Close profile dropdown when clicking outside
document.addEventListener('click', function(e) {
  const menu = document.querySelector('.user-profile-menu');
  const dropdown = document.getElementById('profile-dropdown');
  if (menu && dropdown && !menu.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});

function showAuthScreen(tab = 'login') {
  document.getElementById('auth-screen').classList.add('active');
  document.querySelector('.sidebar').classList.add('hidden');
  document.querySelector('.main').classList.add('hidden');
  showAuthTab(tab);
}

function showMainApp() {
  document.getElementById('auth-screen').classList.remove('active');
  document.querySelector('.sidebar').classList.remove('hidden');
  document.querySelector('.main').classList.remove('hidden');
  updateAuthUI();
  showPage('dashboard');
}

function showAuthTab(tab) {
  document.getElementById('auth-login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('auth-register-form').classList.toggle('hidden', tab !== 'register');
  document.getElementById('auth-tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('auth-tab-register').classList.toggle('active', tab === 'register');
}

function openLogin() { showAuthScreen('login'); }
async function doLogin() {
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value;
  if (!u || !p) { showToast('❌ Provide credentials'); return; }
  const res = await apiFetch('login', { username: u, password: p });
  if (res.ok) {
    window.isAuth = true;
    window.currentUser = res.username;
    window.currentRole = res.role || 'user';
    window.currentCustomerId = res.customer_id || null;
    document.getElementById('auth-badge').textContent = res.username + ' (Sign out)';
    document.getElementById('auth-badge').onclick = toggleProfileMenu;
    document.getElementById('role-badge').textContent = window.currentRole.toUpperCase();
    showToast('✅ Signed in');
    await refreshData();
    showMainApp();
  } else showToast('❌ ' + (res.error || 'Login failed'));
}

async function registerUser() {
  const u = document.getElementById('register-username').value.trim();
  const fullName = document.getElementById('register-fullname').value.trim();
  const contact = document.getElementById('register-contact').value.trim();
  const address = document.getElementById('register-address').value.trim();
  const p = document.getElementById('register-password').value;
  const c = document.getElementById('register-password-confirm').value;
  if (!u || !fullName || !contact || !address || !p || !c) { showToast('❌ Complete all fields'); return; }
  if (p !== c) { showToast('❌ Passwords do not match'); return; }
  const res = await apiFetch('register', { username: u, password: p, full_name: fullName, contact, address });
  if (res.ok) {
    window.isAuth = true;
    window.currentUser = res.username;
    window.currentRole = res.role || 'user';
    window.currentCustomerId = res.customer_id || null;
    document.getElementById('auth-badge').textContent = res.username + ' (Sign out)';
    document.getElementById('auth-badge').onclick = toggleProfileMenu;
    document.getElementById('role-badge').textContent = window.currentRole.toUpperCase();
    showToast('✅ Account created');
    await refreshData();
    showMainApp();
  } else {
    showToast('❌ ' + (res.error || 'Registration failed'));
  }
}

async function doLogout() {
  const res = await apiFetch('logout');
  if (res.ok) {
    window.isAuth = false;
    window.currentUser = null;
    window.currentRole = 'guest';
    window.currentCustomerId = null;
    document.getElementById('auth-badge').textContent = 'Not signed in';
    document.getElementById('auth-badge').onclick = openLogin;
    document.getElementById('role-badge').textContent = 'Guest';
    showToast('✅ Signed out');
    showAuthScreen('login');
  }
}

async function checkAuthBadge() {
  try {
    const res = await apiFetch('current_user');
    if (res.ok) {
      window.isAuth = true;
      window.currentUser = res.username;
      window.currentRole = res.role || 'user';
      window.currentCustomerId = res.customer_id || null;
      document.getElementById('auth-badge').textContent = res.username + ' (Sign out)';
      document.getElementById('auth-badge').onclick = toggleProfileMenu;
      document.getElementById('role-badge').textContent = window.currentRole.toUpperCase();
    } else {
      window.isAuth = false;
      window.currentUser = null;
      window.currentRole = 'guest';
      window.currentCustomerId = null;
      document.getElementById('auth-badge').textContent = 'Not signed in';
      document.getElementById('auth-badge').onclick = openLogin;
      document.getElementById('role-badge').textContent = 'Guest';
    }
  } catch (e) { console.error(e); }
}

// ── Profile & User Settings ──────────────────────────────────
window.userProfiles = JSON.parse(localStorage.getItem('userProfiles')) || {};

function updateAuthUI() {
  document.querySelectorAll('.requires-auth').forEach(el => {
    el.style.display = window.isAuth ? '' : 'none';
  });
  document.querySelectorAll('.requires-user').forEach(el => {
    el.style.display = window.isAuth && window.currentRole === 'user' ? '' : 'none';
  });
  document.querySelectorAll('.requires-admin').forEach(el => {
    el.style.display = window.isAuth && window.currentRole === 'admin' ? '' : 'none';
  });
  document.querySelectorAll('[data-admin-only]').forEach(el => {
    el.style.display = window.isAuth && window.currentRole === 'admin' ? '' : 'none';
  });
  updateProfileDisplay();
  renderMedicines(); renderSuppliers(); renderTransactions();
}

function updateProfileDisplay() {
  const profile = window.userProfiles[window.currentUser] || { pic_emoji: '👤', name: window.currentUser || 'User' };
  const badge = document.getElementById('auth-badge');
  if (badge && window.isAuth) {
    if (profile.pic_image) {
      badge.innerHTML = `<img src="${profile.pic_image}" alt="profile" style="width:24px;height:24px;border-radius:50%;object-fit:cover;margin-right:4px;display:inline-block"/> ${profile.name || window.currentUser}`;
    } else {
      badge.textContent = (profile.pic_emoji || '👤') + ' ' + (profile.name || window.currentUser);
    }
  }
  const profileName = document.getElementById('profile-name');
  if (profileName) {
    profileName.textContent = profile.name || window.currentUser || 'User';
  }
}

function toggleProfileMenu() {
  if (!window.isAuth) { openLogin(); return; }
  const dropdown = document.getElementById('profile-dropdown');
  dropdown.classList.toggle('hidden');
}

function logout() { doLogout(); }

function openProfileModal() {
  if (!window.isAuth) { openLogin(); return; }
  const profile = window.userProfiles[window.currentUser] || {};
  document.getElementById('profile-pic').value = profile.pic_emoji || '👤';
  document.getElementById('profile-pic-file').value = '';
  const display = document.getElementById('profile-pic-display');
  if (profile.pic_image) {
    display.innerHTML = `<img src="${profile.pic_image}" alt="profile" style="width:100%;height:100%;object-fit:cover;border-radius:12px"/>`;
  } else {
    display.textContent = profile.pic_emoji || '👤';
  }
  document.getElementById('profile-name-edit').value = profile.name || window.currentUser;
  document.getElementById('profile-contact').value = profile.contact || '';
  document.getElementById('profile-address').value = profile.address || '';
  document.getElementById('profile-role').value = window.currentRole.toUpperCase();
  
  // Handle file input change
  document.getElementById('profile-pic-file').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(evt) {
        const display = document.getElementById('profile-pic-display');
        display.innerHTML = `<img src="${evt.target.result}" alt="preview" style="width:100%;height:100%;object-fit:cover;border-radius:12px"/>`;
      };
      reader.readAsDataURL(file);
    }
  });
  openModal('modal-profile');
}

function saveProfile() {
  const fileInput = document.getElementById('profile-pic-file');
  const emojiInput = document.getElementById('profile-pic').value.trim() || '👤';
  const name = document.getElementById('profile-name-edit').value.trim() || window.currentUser;
  const contact = document.getElementById('profile-contact').value.trim();
  const address = document.getElementById('profile-address').value.trim();
  
  const profile = { pic_emoji: emojiInput.charAt(0), name, contact, address };
  
  // If a file was selected, convert to base64
  if (fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function(evt) {
      profile.pic_image = evt.target.result;
      window.userProfiles[window.currentUser] = profile;
      localStorage.setItem('userProfiles', JSON.stringify(window.userProfiles));
      updateProfileDisplay();
      closeModal('modal-profile');
      showToast('✅ Profile saved');
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    window.userProfiles[window.currentUser] = profile;
    localStorage.setItem('userProfiles', JSON.stringify(window.userProfiles));
    updateProfileDisplay();
    closeModal('modal-profile');
    showToast('✅ Profile saved');
  }
}

// ── DASHBOARD ────────────────────────────────────────────────
function renderDashboard() {
<<<<<<< HEAD
  const myTxns = window.currentRole === 'user'
    ? DB.transactions.filter(t => t.customer_id == window.currentCustomerId)
    : DB.transactions;

  document.getElementById('stat-medicines').textContent = DB.medicines.length;
  document.getElementById('stat-customers').textContent = DB.customers.length;
  document.getElementById('stat-transactions').textContent = myTxns.length;
=======
  document.getElementById('stat-medicines').textContent = DB.medicines.length;
  document.getElementById('stat-customers').textContent = DB.customers.length;
  document.getElementById('stat-transactions').textContent = DB.transactions.length;
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  document.getElementById('stat-revenue').textContent = peso(DB.totalRevenue());
  document.getElementById('welcome-user').textContent = `Hello, ${window.currentUser || 'Guest'}`;
  document.getElementById('welcome-message').textContent = window.currentRole === 'admin'
    ? 'You have full access to manage inventory, people, and reporting.'
    : 'Browse available products and process sales with an easy, secure workflow.';

  // Recent 5 transactions (INNER JOIN: txn + customer + medicine)
<<<<<<< HEAD
  const recent = [...myTxns].reverse().slice(0, 5);
=======
  const recent = [...DB.transactions].reverse().slice(0, 5);
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  document.getElementById('dash-recent-body').innerHTML = recent.map(t => {
    const c = DB.getCustomer(t.customer_id);
    const m = DB.getMedicine(t.medicine_id);
    return `<tr>
      <td><b>#${t.txn_id}</b></td>
      <td>${c ? c.name : nullCell()}</td>
      <td>${m ? m.name : nullCell()}</td>
      <td>${t.qty}</td>
      <td>${peso(t.total)}</td>
      <td>${t.date}</td>
    </tr>`;
  }).join('');

  // Order Processing Workflow
<<<<<<< HEAD
  const processing = myTxns.filter(t => t.order_status === 'Processing');
  const delivery = myTxns.filter(t => t.order_status === 'In Delivery');
  const received = myTxns.filter(t => t.order_status === 'Received');
=======
  const processing = DB.transactions.filter(t => t.order_status === 'Processing');
  const delivery = DB.transactions.filter(t => t.order_status === 'In Delivery');
  const received = DB.transactions.filter(t => t.order_status === 'Received');
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  
  document.getElementById('orders-processing').innerHTML = processing.length
    ? processing.map(t => {
        const c = DB.getCustomer(t.customer_id);
        const m = DB.getMedicine(t.medicine_id);
        return `<div class="order-item" onclick="showOrderDetail(${t.txn_id})">
          <div class="order-item-figure">
            ${m && m.image ? `<img src="${m.image}" alt="${m.name}"/>` : `<div class="order-item-icon">💊</div>`}
          </div>
          <div class="order-item-body">
            <div class="order-item-header">#${t.txn_id} - ${c ? c.name : 'Customer'}</div>
            <div class="order-item-detail">${m ? m.name : ''} × ${t.qty}</div>
            <div class="order-item-price">${peso(t.total)}</div>
          </div>
        </div>`;
      }).join('')
    : '<div class="empty-state">No orders processing</div>';
    
  document.getElementById('orders-delivery').innerHTML = delivery.length
    ? delivery.map(t => {
        const c = DB.getCustomer(t.customer_id);
        const m = DB.getMedicine(t.medicine_id);
        return `<div class="order-item" onclick="showOrderDetail(${t.txn_id})">
          <div class="order-item-figure">
            ${m && m.image ? `<img src="${m.image}" alt="${m.name}"/>` : `<div class="order-item-icon">💊</div>`}
          </div>
          <div class="order-item-body">
            <div class="order-item-header">#${t.txn_id} - ${c ? c.name : 'Customer'}</div>
            <div class="order-item-detail">${m ? m.name : ''} × ${t.qty}</div>
            <div class="order-item-price">${peso(t.total)}</div>
          </div>
        </div>`;
      }).join('')
    : '<div class="empty-state">No orders in delivery</div>';
    
  document.getElementById('orders-received').innerHTML = received.length
    ? received.map(t => {
        const c = DB.getCustomer(t.customer_id);
        const m = DB.getMedicine(t.medicine_id);
        return `<div class="order-item" onclick="showOrderDetail(${t.txn_id})">
          <div class="order-item-figure">
            ${m && m.image ? `<img src="${m.image}" alt="${m.name}"/>` : `<div class="order-item-icon">💊</div>`}
          </div>
          <div class="order-item-body">
            <div class="order-item-header">#${t.txn_id} - ${c ? c.name : 'Customer'}</div>
            <div class="order-item-detail">${m ? m.name : ''} × ${t.qty}</div>
            <div class="order-item-price">${peso(t.total)}</div>
          </div>
        </div>`;
      }).join('')
    : '<div class="empty-state">No completed orders</div>';

  // Low stock (≤10)
  const lowStock = DB.medicines.filter(m => m.stock <= 10);
  document.getElementById('dash-stock-body').innerHTML = lowStock.length
    ? lowStock.map(m => `<tr>
        <td>${m.name}</td>
        <td class="${m.stock <= 5 ? 'stock-low' : ''}">${m.stock}</td>
        <td>${m.stock === 0 ? '🔴 Out of Stock' : m.stock <= 5 ? '🟠 Critical' : '🟡 Low'}</td>
      </tr>`).join('')
    : `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:20px">✅ All stock levels are healthy</td></tr>`;
}

// ── MEDICINES ────────────────────────────────────────────────
function renderMedicines(filter = '') {
  const list = DB.medicines.filter(m =>
    !filter || m.name.toLowerCase().includes(filter.toLowerCase()) ||
    m.category.toLowerCase().includes(filter.toLowerCase())
  );
  document.getElementById('medicines-body').innerHTML = list.map(m => {
    const sup = DB.getSupplier(m.supplier_id);
<<<<<<< HEAD
    const actionButtons = window.currentRole === 'admin'
      ? `<button class="btn btn-primary" style="padding: 5px 10px; font-size: 0.72rem; margin-right: 4px;" onclick="restockMedicine(${m.medicine_id}, '${m.name}')">Restock</button>
         <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.72rem;" onclick="deleteMedicine(${m.medicine_id})">Delete</button>`
      : '';
=======
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    return `<tr>
      <td><b>${m.medicine_id}</b></td>
      <td>${m.name}</td>
      <td><span class="status status-completed" style="background:#ede9fe;color:#6d28d9">${m.category}</span></td>
      <td>${sup ? sup.name : nullCell()}</td>
      <td>${peso(m.price)}</td>
      <td class="${m.stock <= 10 ? 'stock-low' : 'stock-ok'}">${m.stock}</td>
      <td>${m.expiry}</td>
<<<<<<< HEAD
      <td>${actionButtons}</td>
=======
      <td>${window.isAuth ? `<button class="btn btn-primary" onclick="requestMoreMedicine(${m.medicine_id}, '${m.name}')">Request More</button>` : ''}</td>
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    </tr>`;
  }).join('') || `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--text-muted)">No medicines found.</td></tr>`;
}

<<<<<<< HEAD
async function restockMedicine(medicineId, medicineName) {
  if (window.currentRole !== 'admin') return;
  const qtyStr = prompt(`Enter restock quantity for ${medicineName}:`, "50");
  if (qtyStr === null) return;
  const qty = parseInt(qtyStr);
  if (isNaN(qty) || qty <= 0) {
    showToast('❌ Invalid quantity');
    return;
  }
  try {
    const res = await apiFetch('restock_medicine', { medicine_id: medicineId, qty: qty });
    if (res.ok) {
      showToast(`✅ Added ${qty} units of ${medicineName}`);
      await refreshData();
    } else {
      showToast('❌ Failed to restock.');
    }
  } catch (e) {
    console.error(e);
    showToast('❌ Error restocking medicine.');
  }
=======
function requestMoreMedicine(medicineId, medicineName) {
  if (!window.isAuth) { openLogin(); return; }
  const medicine = DB.getMedicine(medicineId);
  if (!medicine) return;
  
  // Create a request object in transactions
  const currentQty = 5; // Default request quantity
  const txn = {
    txn_id: Date.now(),
    customer_id: window.currentUser,
    medicine_id: medicineId,
    qty: currentQty,
    unit_price: medicine.price,
    total: medicine.price * currentQty,
    status: 'Pending',
    order_status: 'Requested',
    date: new Date().toLocaleDateString()
  };
  DB.transactions.push(txn);
  showToast(`✅ Requested ${currentQty} units of ${medicineName}`);
  renderDashboard();
  renderTransactions();
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
}

function filterMedicines(v) { renderMedicines(v); }

async function addMedicine() {
  const name    = document.getElementById('med-name').value.trim();
  const cat     = document.getElementById('med-category').value;
  const supId   = parseInt(document.getElementById('med-supplier').value);
  const price   = parseFloat(document.getElementById('med-price').value);
  const stock   = parseInt(document.getElementById('med-stock').value);
  const expiry  = document.getElementById('med-expiry').value;
  if (!name || isNaN(price) || isNaN(stock) || !expiry) { showToast('❌ Please fill in all fields.'); return; }
  const res = await apiFetch('add_medicine', { name, category: cat, supplier_id: supId, price, stock, expiry });
  if (res.ok) {
    closeModal('modal-add-medicine');
    await refreshData();
    showToast(`✅ ${name} added!`);
  } else showToast('❌ Failed to add medicine.');
}

async function deleteMedicine(id) {
  if (!confirm('Delete this medicine?')) return;
  const res = await apiFetch('delete_medicine', { medicine_id: id });
  if (res.ok) { await refreshData(); showToast('🗑️ Medicine removed.'); }
  else showToast('❌ Failed to remove medicine.');
}

// ── CUSTOMERS ────────────────────────────────────────────────
function renderCustomers(filter = '') {
  const list = DB.customers.filter(c =>
    !filter || c.name.toLowerCase().includes(filter.toLowerCase())
  );
  document.getElementById('customers-body').innerHTML = list.map(c => `
    <tr>
      <td><b>${c.customer_id}</b></td>
      <td>${c.name}</td>
      <td>${c.contact}</td>
      <td>${c.address}</td>
      <td>${DB.customerPurchaseCount(c.customer_id)}</td>
      <td>${window.isAuth ? `<button class="btn btn-danger" onclick="deleteCustomer(${c.customer_id})">Delete</button>` : ''}</td>
    </tr>`).join('') || `<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted)">No customers found.</td></tr>`;
}

function filterCustomers(v) { renderCustomers(v); }

function addCustomer() {
  (async () => {
    const name    = document.getElementById('cust-name').value.trim();
    const contact = document.getElementById('cust-contact').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    if (!name || !contact) { showToast('❌ Name and contact are required.'); return; }
    const res = await apiFetch('add_customer', { name, contact, address });
    if (res.ok) { closeModal('modal-add-customer'); await refreshData(); showToast(`✅ ${name} added!`); }
    else showToast('❌ Failed to add customer.');
  })();
}

function deleteCustomer(id) {
  (async () => {
    if (!confirm('Delete this customer?')) return;
    const res = await apiFetch('delete_customer', { customer_id: id });
    if (res.ok) { await refreshData(); showToast('🗑️ Customer removed.'); }
    else showToast('❌ Failed to remove customer.');
  })();
}

// ── SUPPLIERS ────────────────────────────────────────────────
function renderSuppliers() {
  document.getElementById('suppliers-body').innerHTML = DB.suppliers.map(s => {
    const count = DB.medicines.filter(m => m.supplier_id === s.supplier_id).length;
    return `<tr>
      <td><b>${s.supplier_id}</b></td>
      <td>${s.name}</td>
      <td>${s.contact}</td>
      <td>${s.address}</td>
      <td>${count}</td>
    </tr>`;
  }).join('');
}

function addSupplier() {
  (async () => {
    const name    = document.getElementById('sup-name').value.trim();
    const contact = document.getElementById('sup-contact').value.trim();
    const address = document.getElementById('sup-address').value.trim();
    if (!name) { showToast('❌ Supplier name is required.'); return; }
    const res = await apiFetch('add_supplier', { name, contact, address });
    if (res.ok) { closeModal('modal-add-supplier'); await refreshData(); showToast(`✅ ${name} added!`); }
    else showToast('❌ Failed to add supplier.');
  })();
}

// ── SELL PAGE ────────────────────────────────────────────────
<<<<<<< HEAD
// ── SELL PAGE ────────────────────────────────────────────────
window.selectedCustomerId = null;

function onAdminSelectBuyer(id) {
  window.selectedCustomerId = id;
  const customer = DB.getCustomer(id);
  document.getElementById('order-contact').value = customer ? customer.contact : '';
}

function renderSellPage() {
  window.selectedMedicineId = null;
  const container = document.getElementById('buyer-select-container');
  const contact = document.getElementById('order-contact');
  
  if (window.currentRole === 'admin') {
    container.innerHTML = `<select id="order-buyer-select" onchange="onAdminSelectBuyer(this.value)" class="form-group" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-family:var(--sans);font-size:0.85rem;color:var(--text);background:var(--surface);outline:none;">
      ${DB.customers.map(c => `<option value="${c.customer_id}">${c.name}</option>`).join('')}
    </select>`;
    const firstCust = DB.customers[0];
    window.selectedCustomerId = firstCust ? firstCust.customer_id : null;
    contact.value = firstCust ? firstCust.contact : '';
  } else {
    const customer = DB.customers.find(c => c.customer_id == window.currentCustomerId);
    container.innerHTML = `<input type="text" id="order-buyer" readonly value="${customer ? customer.name : (window.currentUser || '')}" />`;
    window.selectedCustomerId = window.currentCustomerId;
    contact.value = customer ? customer.contact : '';
  }
=======
function renderSellPage() {
  window.selectedMedicineId = null;
  const buyer = document.getElementById('order-buyer');
  const contact = document.getElementById('order-contact');
  buyer.value = window.currentUser ? window.currentUser : 'Not signed in';
  const customer = DB.customers.find(c => c.customer_id == window.currentCustomerId);
  contact.value = customer ? customer.contact : '';
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a

  const summary = document.getElementById('selected-medicine-summary');
  summary.textContent = 'Select a medicine card from the list on the right.';

  const list = document.getElementById('sell-medicine-list');
  const medicines = DB.medicines.filter(m => m.stock > 0);
  list.innerHTML = medicines.map(m => `
    <button type="button" class="medicine-card" data-id="${m.medicine_id}" onclick="selectSellMedicine(${m.medicine_id})">
      <div class="medicine-card-image">
        ${m.image ? `<img src="${m.image}" alt="${m.name}" loading="lazy"/>` : `<div class="medicine-icon">${m.icon || '💊'}</div>`}
      </div>
      <div class="medicine-name">${m.name}</div>
      <div class="medicine-meta">${m.category} • Stock ${m.stock}</div>
      <div class="medicine-price">${peso(m.price)}</div>
    </button>
  `).join('');

  document.querySelectorAll('input[name="payment-method"]').forEach(r => {
    r.checked = r.value === 'Cash on Delivery';
  });
  updateSellPrice();
}

function selectSellMedicine(id) {
  window.selectedMedicineId = id;
  const med = DB.getMedicine(id);
  document.querySelectorAll('.medicine-card').forEach(card => {
    card.classList.toggle('selected', parseInt(card.dataset.id) === id);
  });
  const summary = document.getElementById('selected-medicine-summary');
  if (med) {
    summary.innerHTML = `<strong>${med.name}</strong><br/>${med.category} • Stock ${med.stock}<br/>${peso(med.price)}`;
  } else {
    summary.textContent = 'Select a medicine card from the list on the right.';
  }
  updateSellPrice();
}

function getSelectedPaymentMethod() {
  return document.querySelector('input[name="payment-method"]:checked')?.value || 'Cash on Delivery';
}

function updateSellPrice() {
  const medId = window.selectedMedicineId;
  const qty   = parseInt(document.getElementById('sell-qty').value) || 0;
  const med   = DB.getMedicine(medId);
  if (med) {
    document.getElementById('sell-unit-price').textContent = peso(med.price);
    document.getElementById('sell-total-price').textContent = peso(med.price * qty);
  } else {
    document.getElementById('sell-unit-price').textContent = '₱0.00';
    document.getElementById('sell-total-price').textContent = '₱0.00';
  }
}

function processSale() {
  (async () => {
<<<<<<< HEAD
    const custId = window.selectedCustomerId;
=======
    const custId = window.currentCustomerId;
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    const medId  = window.selectedMedicineId;
    const qty    = parseInt(document.getElementById('sell-qty').value);
    const paymentMethod = getSelectedPaymentMethod();

<<<<<<< HEAD
    if (!custId) { showToast('❌ You must select a customer to order.'); return; }
    if (!medId)  { showToast('❌ Please select a medicine from the gallery.'); return; }
    if (!qty || qty < 1) { showToast('❌ Quantity must be at least 1.'); return; }

    const res = await apiFetch('process_sale', { customer_id: custId, medicine_id: medId, qty, payment_method: paymentMethod });
=======
    if (!custId) { showToast('❌ You must be signed in as a customer to order.'); return; }
    if (!medId)  { showToast('❌ Please select a medicine from the gallery.'); return; }
    if (!qty || qty < 1) { showToast('❌ Quantity must be at least 1.'); return; }

    const res = await apiFetch('process_sale', { medicine_id: medId, qty, payment_method: paymentMethod });
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    if (res.ok) {
      showToast(`✅ Order placed! Total: ${peso(res.total)}`);
      await refreshData();
      if (res.txn_id) {
        const inv = await apiFetch('get_invoice', { txn_id: res.txn_id });
        if (inv.ok) showReceiptModal(inv.invoice, paymentMethod);
        else showToast('⚠️ Order placed, receipt unavailable');
      }
    } else showToast(`❌ ${res.error || 'Order failed'}`);
  })();
}

let currentReceiptHtml = '';
function showReceiptModal(invoice, paymentMethod = '') {
<<<<<<< HEAD
  const html = `<div style="font-size:0.93rem;color:#1a202c;font-family:sans-serif;">
    <p><strong>Invoice #${invoice.txn_id}</strong> • ${invoice.date}</p>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:12px 0;"/>
    <p><strong>Customer:</strong><br/>${invoice.customer_name}<br/>${invoice.customer_contact}<br/>${invoice.customer_address}</p>
    <p><strong>Payment Method:</strong><br/>${paymentMethod}</p>
    <p><strong>Medicine:</strong><br/>${invoice.medicine_name} (${invoice.medicine_category})</p>
    <p><strong>Supplier:</strong><br/>${invoice.supplier_name}</p>
    <table style="width:100%;border-collapse:collapse;margin-top:12px">
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;color:#718096;font-size:0.85rem">Qty</th><td style="padding:8px;border-bottom:1px solid #e2e8f0">${invoice.qty}</td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;color:#718096;font-size:0.85rem">Unit Price</th><td style="padding:8px;border-bottom:1px solid #e2e8f0">${peso(invoice.unit_price)}</td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;color:#718096;font-size:0.85rem">Total</th><td style="padding:8px;border-bottom:1px solid #e2e8f0"><strong>${peso(invoice.total)}</strong></td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;color:#718096;font-size:0.85rem">Payment Status</th><td style="padding:8px;border-bottom:1px solid #e2e8f0"><span style="color:#16a34a;font-weight:700">${invoice.status}</span></td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;color:#718096;font-size:0.85rem">Order Status</th><td style="padding:8px;border-bottom:1px solid #e2e8f0"><span>${invoice.order_status || 'Processing'}</span></td></tr>
    </table>
    <p style="margin-top:16px;color:#718096;font-size:0.85rem">Thank you for shopping with MedCore Pharmacy.</p>
=======
  const html = `<div style="font-size:0.93rem;color:var(--text);">
    <p><strong>Invoice #${invoice.txn_id}</strong> • ${invoice.date}</p>
    <hr/>
    <p><strong>Customer</strong><br/>${invoice.customer_name}<br/>${invoice.customer_contact}<br/>${invoice.customer_address}</p>
    <p><strong>Payment Method</strong><br/>${paymentMethod}</p>
    <p><strong>Medicine</strong><br/>${invoice.medicine_name} (${invoice.medicine_category})</p>
    <p><strong>Supplier</strong><br/>${invoice.supplier_name}</p>
    <table style="width:100%;border-collapse:collapse;margin-top:12px">
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">Qty</th><td style="padding:8px;border-bottom:1px solid #ddd">${invoice.qty}</td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">Unit Price</th><td style="padding:8px;border-bottom:1px solid #ddd">${peso(invoice.medicine_price)}</td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">Total</th><td style="padding:8px;border-bottom:1px solid #ddd">${peso(invoice.total)}</td></tr>
      <tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">Status</th><td style="padding:8px;border-bottom:1px solid #ddd">${invoice.status}</td></tr>
    </table>
    <p style="margin-top:16px;color:var(--text-muted)">Thank you for shopping with MedCore Pharmacy.</p>
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  </div>`;
  document.getElementById('receipt-content').innerHTML = html;
  currentReceiptHtml = html;
  openModal('modal-receipt');
}

function printReceipt() {
  if (!currentReceiptHtml) return;
<<<<<<< HEAD
  const w = window.open('', '_blank');
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Receipt</title><style>body{font-family:sans-serif;padding:24px;color:#1a202c} table{width:100%;border-collapse:collapse;margin-top:14px} th,td{padding:10px;border:1px solid #e2e8f0;text-align:left} h2{margin-bottom:0.5rem;color:#1a56db}</style></head><body><h2>MedCore Pharmacy Receipt</h2>${currentReceiptHtml}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => {
    w.print();
    w.close();
  }, 250);
}

async function printInvoice(txnId) {
  try {
    const inv = await apiFetch('get_invoice', { txn_id: txnId });
    if (inv.ok) {
      showReceiptModal(inv.invoice, inv.invoice.payment_method || 'Cash on Delivery');
    } else {
      showToast('❌ Invoice data not found.');
    }
  } catch (e) {
    console.error(e);
    showToast('❌ Error fetching invoice details.');
  }
=======
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111} table{width:100%;border-collapse:collapse;margin-top:14px} th,td{padding:10px;border:1px solid #ddd;text-align:left} h2{margin-bottom:0.5rem}</style></head><body><h2>MedCore Pharmacy Receipt</h2>${currentReceiptHtml}<script>window.print();</script></body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
}

function renderTodaysSales() {
  const today = new Date().toISOString().split('T')[0];
  const todays = DB.transactions.filter(t => t.date.startsWith(today)).reverse();
  document.getElementById('todays-sales-body').innerHTML = todays.length
    ? todays.map(t => {
        const c = DB.getCustomer(t.customer_id);
        const m = DB.getMedicine(t.medicine_id);
        return `<tr>
          <td>${t.date.split(' ')[1]}</td>
          <td>${c ? c.name : nullCell()}</td>
          <td>${m ? m.name : nullCell()}</td>
          <td>${t.qty}</td>
          <td>${peso(t.total)}</td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--text-muted)">No sales today yet.</td></tr>`;
}

// ── TRANSACTIONS HISTORY ─────────────────────────────────────
let txnFilter = '', txnStatusFilter = '';

function getOrderStatusColor(status) {
  const colors = {
    'Processing': '#fbbf24',
    'In Delivery': '#60a5fa',
    'Received': '#34d399',
    'Cancelled': '#ef4444'
  };
  return colors[status] || '#9ca3af';
}

<<<<<<< HEAD
async function updateOrderStatus(txnId, newStatus) {
  try {
    const res = await apiFetch('update_order_status', { txn_id: txnId, order_status: newStatus });
    if (res.ok) {
      const txn = DB.transactions.find(t => t.txn_id === txnId);
      if (txn) {
        txn.order_status = newStatus;
        renderTransactions();
        renderDashboard();
        showToast(`✅ Order #${txnId} updated to ${newStatus}`);
      }
    } else {
      showToast(`❌ Failed to update status: ${res.error || 'Unknown error'}`);
    }
  } catch (e) {
    console.error(e);
    showToast('❌ Error updating status on server.');
=======
function updateOrderStatus(txnId, newStatus) {
  const txn = DB.transactions.find(t => t.txn_id === txnId);
  if (txn) {
    txn.order_status = newStatus;
    renderTransactions();
    renderDashboard();
    showToast(`✅ Order #${txnId} updated to ${newStatus}`);
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
  }
}

function showOrderDetail(txnId) {
  const txn = DB.transactions.find(t => t.txn_id === txnId);
  if (!txn) return;
  const c = DB.getCustomer(txn.customer_id);
  const m = DB.getMedicine(txn.medicine_id);
  showToast(`📦 Order #${txn.txn_id}: ${m?.name} for ${c?.name} - ${txn.order_status}`);
}

function renderTransactions() {
  // JOIN: transactions ⟕ customers ⟕ medicines ⟕ suppliers
<<<<<<< HEAD
  let list = DB.transactions;
  if (window.currentRole === 'user') {
    list = DB.transactions.filter(t => t.customer_id == window.currentCustomerId);
  }
  
  const rows = list.map(t => {
=======
  const rows = DB.transactions.map(t => {
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a
    const c   = DB.getCustomer(t.customer_id);
    const m   = DB.getMedicine(t.medicine_id);
    const sup = m ? DB.getSupplier(m.supplier_id) : null;
    return { ...t, customer_name: c?.name, medicine_name: m?.name, category: m?.category, supplier_name: sup?.name };
  });

  const filtered = rows.filter(r => {
    const matchText = !txnFilter ||
      r.txn_id.toString().includes(txnFilter) ||
      (r.customer_name || '').toLowerCase().includes(txnFilter.toLowerCase()) ||
      (r.medicine_name || '').toLowerCase().includes(txnFilter.toLowerCase());
    const matchStatus = !txnStatusFilter || r.status === txnStatusFilter;
    return matchText && matchStatus;
  }).reverse();

  document.getElementById('txn-count').textContent = `${filtered.length} records`;

  document.getElementById('transactions-body').innerHTML = filtered.map(r => {
    const orderStatusOptions = window.currentRole === 'admin'
      ? `<select class="order-status-select" onchange="updateOrderStatus(${r.txn_id}, this.value)">
           <option value="Processing" ${r.order_status === 'Processing' ? 'selected' : ''}>Processing</option>
           <option value="In Delivery" ${r.order_status === 'In Delivery' ? 'selected' : ''}>In Delivery</option>
           <option value="Received" ${r.order_status === 'Received' ? 'selected' : ''}>Received</option>
           <option value="Cancelled" ${r.order_status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
         </select>`
      : `<span class="status-badge" style="background:${getOrderStatusColor(r.order_status)}">${r.order_status || 'Processing'}</span>`;
    
    return `<tr>
      <td><b>#${r.txn_id}</b></td>
      <td>${cell(r.customer_name)}</td>
      <td>${cell(r.medicine_name)}</td>
      <td>${cell(r.category)}</td>
      <td>${cell(r.supplier_name)}</td>
      <td>${r.qty}</td>
      <td>${peso(r.unit_price)}</td>
      <td><b>${peso(r.total)}</b></td>
      <td>${statusBadge(r.status)}</td>
      <td>${orderStatusOptions}</td>
      <td>${r.date}</td>
      <td><button class="btn" onclick="printInvoice(${r.txn_id})">Print</button></td>
    </tr>`;
  }).join('') ||
    `<tr><td colspan="12" style="text-align:center;padding:20px;color:var(--text-muted)">No transactions found.</td></tr>`;
}

function filterTransactions(v) { txnFilter = v; renderTransactions(); }
function filterByStatus(v)     { txnStatusFilter = v; renderTransactions(); }

function exportTransactionsCSV() {
  const rows = DB.transactions.map(t => {
    const c = DB.getCustomer(t.customer_id);
    const m = DB.getMedicine(t.medicine_id);
    return {
      txn_id: t.txn_id,
      customer: c ? c.name : '',
      medicine: m ? m.name : '',
      category: m ? m.category : '',
      supplier: m ? (DB.getSupplier(m.supplier_id)?.name || '') : '',
      qty: t.qty,
      unit_price: t.unit_price,
      total: t.total,
      status: t.status,
      date: t.date,
    };
  });
  const header = Object.keys(rows[0] || {}).join(',') + '\n';
  const csv = header + rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click(); URL.revokeObjectURL(url);
}

// ── SQL JOINS ─────────────────────────────────────────────────
const SQL_JOINS = {

  inner: {
    label: 'INNER JOIN',
    description: 'Returns only rows that have matching values in ALL joined tables. Transactions with no matching customer or medicine are excluded.',
    sql:
`<span class="cmt">-- INNER JOIN: transactions + customers + medicines + suppliers</span>
<span class="kw">SELECT</span>
    <span class="col">t.txn_id</span>,
    <span class="col">c.name</span>        <span class="kw">AS</span> <span class="alias">customer_name</span>,
    <span class="col">m.name</span>        <span class="kw">AS</span> <span class="alias">medicine_name</span>,
    <span class="col">m.category</span>,
    <span class="col">s.name</span>        <span class="kw">AS</span> <span class="alias">supplier_name</span>,
    <span class="col">t.qty</span>,
    <span class="col">t.unit_price</span>,
    <span class="col">t.total</span>,
    <span class="col">t.status</span>,
    <span class="col">t.date</span>
<span class="kw">FROM</span>       <span class="tbl">transactions</span>  <span class="alias">t</span>
<span class="kw">INNER JOIN</span> <span class="tbl">customers</span>     <span class="alias">c</span>  <span class="kw">ON</span> <span class="col">t.customer_id</span>  = <span class="col">c.customer_id</span>
<span class="kw">INNER JOIN</span> <span class="tbl">medicines</span>     <span class="alias">m</span>  <span class="kw">ON</span> <span class="col">t.medicine_id</span>  = <span class="col">m.medicine_id</span>
<span class="kw">INNER JOIN</span> <span class="tbl">suppliers</span>     <span class="alias">s</span>  <span class="kw">ON</span> <span class="col">m.supplier_id</span>  = <span class="col">s.supplier_id</span>
<span class="kw">ORDER BY</span>   <span class="col">t.txn_id</span> <span class="kw">DESC</span>;`,
    execute() {
      return DB.transactions.map(t => {
        const c   = DB.getCustomer(t.customer_id);
        const m   = DB.getMedicine(t.medicine_id);
        const sup = m ? DB.getSupplier(m.supplier_id) : null;
        if (!c || !m || !sup) return null;
        return { txn_id: t.txn_id, customer_name: c.name, medicine_name: m.name, category: m.category, supplier_name: sup.name, qty: t.qty, unit_price: peso(t.unit_price), total: peso(t.total), status: t.status, date: t.date };
      }).filter(Boolean).reverse();
    },
    headers: ['txn_id','customer_name','medicine_name','category','supplier_name','qty','unit_price','total','status','date'],
  },

  left: {
    label: 'LEFT JOIN',
    description: 'Returns ALL medicines (left table), and matching transaction data where available. Medicines that have never been sold will show NULL for transaction columns.',
    sql:
`<span class="cmt">-- LEFT JOIN: all medicines + their sales (if any)</span>
<span class="kw">SELECT</span>
    <span class="col">m.medicine_id</span>,
    <span class="col">m.name</span>        <span class="kw">AS</span> <span class="alias">medicine_name</span>,
    <span class="col">m.category</span>,
    <span class="col">m.stock</span>,
    <span class="col">m.price</span>,
    <span class="fn">COUNT</span>(<span class="col">t.txn_id</span>) <span class="kw">AS</span> <span class="alias">times_sold</span>,
    <span class="fn">SUM</span>(<span class="col">t.total</span>)   <span class="kw">AS</span> <span class="alias">revenue_generated</span>
<span class="kw">FROM</span>      <span class="tbl">medicines</span>    <span class="alias">m</span>
<span class="kw">LEFT JOIN</span> <span class="tbl">transactions</span> <span class="alias">t</span>  <span class="kw">ON</span> <span class="col">m.medicine_id</span> = <span class="col">t.medicine_id</span>
<span class="kw">GROUP BY</span>  <span class="col">m.medicine_id</span>, <span class="col">m.name</span>, <span class="col">m.category</span>, <span class="col">m.stock</span>, <span class="col">m.price</span>
<span class="kw">ORDER BY</span>  <span class="col">revenue_generated</span> <span class="kw">DESC</span>;`,
    execute() {
      return DB.medicines.map(m => {
        const txns = DB.transactions.filter(t => t.medicine_id === m.medicine_id && t.status === 'Completed');
        const rev  = txns.reduce((s, t) => s + t.total, 0);
        return {
          medicine_id: m.medicine_id,
          medicine_name: m.name,
          category: m.category,
          stock: m.stock,
          price: peso(m.price),
          times_sold: txns.length || null,
          revenue_generated: txns.length ? peso(rev) : null,
        };
      }).sort((a,b) => (parseFloat(b.revenue_generated) || 0) - (parseFloat(a.revenue_generated) || 0));
    },
    headers: ['medicine_id','medicine_name','category','stock','price','times_sold','revenue_generated'],
  },

  right: {
    label: 'RIGHT JOIN',
    description: 'Returns ALL customers (right table), and their transaction data where available. Customers who have never made a purchase show NULL for transaction columns.',
    sql:
`<span class="cmt">-- RIGHT JOIN: transactions + all customers (even with no purchases)</span>
<span class="kw">SELECT</span>
    <span class="col">c.customer_id</span>,
    <span class="col">c.name</span>          <span class="kw">AS</span> <span class="alias">customer_name</span>,
    <span class="col">c.contact</span>,
    <span class="fn">COUNT</span>(<span class="col">t.txn_id</span>)   <span class="kw">AS</span> <span class="alias">total_purchases</span>,
    <span class="fn">SUM</span>(<span class="col">t.total</span>)     <span class="kw">AS</span> <span class="alias">total_spent</span>,
    <span class="fn">MAX</span>(<span class="col">t.date</span>)      <span class="kw">AS</span> <span class="alias">last_purchase</span>
<span class="kw">FROM</span>       <span class="tbl">transactions</span> <span class="alias">t</span>
<span class="kw">RIGHT JOIN</span> <span class="tbl">customers</span>    <span class="alias">c</span>  <span class="kw">ON</span> <span class="col">t.customer_id</span> = <span class="col">c.customer_id</span>
<span class="kw">GROUP BY</span>   <span class="col">c.customer_id</span>, <span class="col">c.name</span>, <span class="col">c.contact</span>
<span class="kw">ORDER BY</span>   <span class="col">total_spent</span> <span class="kw">DESC</span>;`,
    execute() {
      return DB.customers.map(c => {
        const txns   = DB.transactions.filter(t => t.customer_id === c.customer_id && t.status === 'Completed');
        const spent  = txns.reduce((s, t) => s + t.total, 0);
        const latest = txns.length ? txns.sort((a,b) => b.date.localeCompare(a.date))[0].date : null;
        return {
          customer_id: c.customer_id,
          customer_name: c.name,
          contact: c.contact,
          total_purchases: txns.length || null,
          total_spent: txns.length ? peso(spent) : null,
          last_purchase: latest,
        };
      }).sort((a,b) => (parseFloat(b.total_spent) || 0) - (parseFloat(a.total_spent) || 0));
    },
    headers: ['customer_id','customer_name','contact','total_purchases','total_spent','last_purchase'],
  },

  full: {
    label: 'FULL OUTER JOIN',
    description: 'Returns ALL rows from both medicines and suppliers. Shows medicines without a supplier, and suppliers with no medicines stocked.',
    sql:
`<span class="cmt">-- FULL OUTER JOIN: medicines + suppliers (all rows from both)</span>
<span class="kw">SELECT</span>
    <span class="col">m.medicine_id</span>,
    <span class="col">m.name</span>        <span class="kw">AS</span> <span class="alias">medicine_name</span>,
    <span class="col">m.category</span>,
    <span class="col">m.stock</span>,
    <span class="col">s.supplier_id</span>,
    <span class="col">s.name</span>        <span class="kw">AS</span> <span class="alias">supplier_name</span>,
    <span class="col">s.address</span>
<span class="kw">FROM</span>            <span class="tbl">medicines</span>  <span class="alias">m</span>
<span class="kw">FULL OUTER JOIN</span> <span class="tbl">suppliers</span>  <span class="alias">s</span>
    <span class="kw">ON</span> <span class="col">m.supplier_id</span> = <span class="col">s.supplier_id</span>
<span class="kw">ORDER BY</span> <span class="col">s.supplier_id</span>, <span class="col">m.medicine_id</span>;`,
    execute() {
      const rows = [];
      const usedSupIds = new Set();
      DB.medicines.forEach(m => {
        const s = DB.getSupplier(m.supplier_id);
        if (s) usedSupIds.add(s.supplier_id);
        rows.push({ medicine_id: m.medicine_id, medicine_name: m.name, category: m.category, stock: m.stock, supplier_id: s?.supplier_id ?? null, supplier_name: s?.name ?? null, address: s?.address ?? null });
      });
      DB.suppliers.forEach(s => {
        if (!usedSupIds.has(s.supplier_id)) {
          rows.push({ medicine_id: null, medicine_name: null, category: null, stock: null, supplier_id: s.supplier_id, supplier_name: s.name, address: s.address });
        }
      });
      return rows;
    },
    headers: ['medicine_id','medicine_name','category','stock','supplier_id','supplier_name','address'],
  },

  cross: {
    label: 'CROSS JOIN',
    description: 'Returns the Cartesian product — every customer paired with every medicine. Useful for generating all possible prescriptions or recommendation combos.',
    sql:
`<span class="cmt">-- CROSS JOIN: every customer × every medicine (Cartesian Product)</span>
<span class="kw">SELECT</span>
    <span class="col">c.customer_id</span>,
    <span class="col">c.name</span>       <span class="kw">AS</span> <span class="alias">customer_name</span>,
    <span class="col">m.medicine_id</span>,
    <span class="col">m.name</span>       <span class="kw">AS</span> <span class="alias">medicine_name</span>,
    <span class="col">m.category</span>,
    <span class="col">m.price</span>
<span class="kw">FROM</span>         <span class="tbl">customers</span> <span class="alias">c</span>
<span class="kw">CROSS JOIN</span>   <span class="tbl">medicines</span> <span class="alias">m</span>
<span class="kw">ORDER BY</span>     <span class="col">c.customer_id</span>, <span class="col">m.medicine_id</span>
<span class="kw">LIMIT</span> <span class="str">30</span>; <span class="cmt">-- limiting for display</span>`,
    execute() {
      const rows = [];
      DB.customers.slice(0, 3).forEach(c => {
        DB.medicines.slice(0, 10).forEach(m => {
          rows.push({ customer_id: c.customer_id, customer_name: c.name, medicine_id: m.medicine_id, medicine_name: m.name, category: m.category, price: peso(m.price) });
        });
      });
      return rows;
    },
    headers: ['customer_id','customer_name','medicine_id','medicine_name','category','price'],
  },

  self: {
    label: 'SELF JOIN',
    description: 'Joins the medicines table with itself to find medicines in the same category as each other — useful for recommending alternatives.',
    sql:
`<span class="cmt">-- SELF JOIN: medicines table joined with itself (by category)</span>
<span class="kw">SELECT</span>
    <span class="col">a.medicine_id</span>   <span class="kw">AS</span> <span class="alias">medicine_A_id</span>,
    <span class="col">a.name</span>          <span class="kw">AS</span> <span class="alias">medicine_A</span>,
    <span class="col">b.medicine_id</span>   <span class="kw">AS</span> <span class="alias">medicine_B_id</span>,
    <span class="col">b.name</span>          <span class="kw">AS</span> <span class="alias">medicine_B</span>,
    <span class="col">a.category</span>      <span class="kw">AS</span> <span class="alias">shared_category</span>
<span class="kw">FROM</span> <span class="tbl">medicines</span> <span class="alias">a</span>
<span class="kw">JOIN</span> <span class="tbl">medicines</span> <span class="alias">b</span>
    <span class="kw">ON</span>  <span class="col">a.category</span>    = <span class="col">b.category</span>
    <span class="kw">AND</span> <span class="col">a.medicine_id</span> &lt; <span class="col">b.medicine_id</span>
<span class="kw">ORDER BY</span> <span class="col">a.category</span>, <span class="col">a.medicine_id</span>;`,
    execute() {
      const rows = [];
      const meds = DB.medicines;
      for (let i = 0; i < meds.length; i++) {
        for (let j = i + 1; j < meds.length; j++) {
          if (meds[i].category === meds[j].category) {
            rows.push({ medicine_A_id: meds[i].medicine_id, medicine_A: meds[i].name, medicine_B_id: meds[j].medicine_id, medicine_B: meds[j].name, shared_category: meds[i].category });
          }
        }
      }
      return rows;
    },
    headers: ['medicine_A_id','medicine_A','medicine_B_id','medicine_B','shared_category'],
  },
};

function runSqlJoin(btn, type) {
  document.querySelectorAll('.sql-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const join = SQL_JOINS[type];
  if (!join) return;

  document.getElementById('sql-desc').textContent = join.description;
  document.getElementById('sql-code').innerHTML   = join.sql;

  const rows    = join.execute();
  const headers = join.headers;

  document.getElementById('sql-result-info').textContent =
    `→ ${rows.length} row${rows.length !== 1 ? 's' : ''} returned by ${join.label}`;

  document.getElementById('sql-result-head').innerHTML =
    '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';

  document.getElementById('sql-result-body').innerHTML = rows.length
    ? rows.map(row =>
        '<tr>' + headers.map(h => {
          const v = row[h];
          return `<td>${v === null || v === undefined ? nullCell() : v}</td>`;
        }).join('') + '</tr>'
      ).join('')
    : `<tr><td colspan="${headers.length}" style="text-align:center;padding:20px;color:var(--text-muted)">No results</td></tr>`;
}

// ── Populate supplier dropdown in medicine modal ──────────────
function populateSupplierDropdown() {
  const sel = document.getElementById('med-supplier');
  if (!sel) return;
  sel.innerHTML = DB.suppliers.map(s => `<option value="${s.supplier_id}">${s.name}</option>`).join('');
}

// ── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  (async () => {
    await checkAuthBadge();
    if (!window.isAuth) {
      showAuthScreen('login');
    } else {
      await refreshData();
      populateSupplierDropdown();
      showMainApp();
    }
    document.getElementById('modal-add-medicine').addEventListener('click', () => {
      populateSupplierDropdown();
    });
  })();
});
