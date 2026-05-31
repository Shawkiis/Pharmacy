// ═══════════════════════════════════════════════════════
//  db.js — In-Memory Database (No XAMPP / MySQL needed)
//  Tables: suppliers, medicines, customers, transactions
// ═══════════════════════════════════════════════════════

const DB = {

  // ── SUPPLIERS ────────────────────────────────────────
  suppliers: [
    { supplier_id: 1, name: 'Unilab Inc.',       contact: '(02) 8858-1000', address: 'Mandaluyong, Metro Manila' },
    { supplier_id: 2, name: 'Pfizer Philippines', contact: '(02) 8830-8900', address: 'Makati City, Metro Manila' },
    { supplier_id: 3, name: 'MedoPhil Corp.',    contact: '(032) 412-8800', address: 'Cebu City, Cebu' },
    { supplier_id: 4, name: 'GlaxoSmithKline',   contact: '(02) 8892-7100', address: 'Taguig City, Metro Manila' },
    { supplier_id: 5, name: 'Novartis PH',        contact: '(02) 8830-7700', address: 'Pasig City, Metro Manila' },
  ],

  // ── MEDICINES ────────────────────────────────────────
  medicines: [
    { medicine_id: 1,  name: 'Biogesic 500mg',    category: 'Analgesic',    supplier_id: 1, price: 8.00,   stock: 200, expiry: '2026-12-31', image: 'Biogesic.webp' },
    { medicine_id: 2,  name: 'Amoxicillin 500mg', category: 'Antibiotic',   supplier_id: 2, price: 15.50,  stock: 8,   expiry: '2025-09-30', image: 'Amoxicillin.jpeg' },
    { medicine_id: 3,  name: 'Kremil-S',          category: 'Antacid',      supplier_id: 1, price: 12.00,  stock: 5,   expiry: '2026-06-15', image: 'KremilS.webp' },
    { medicine_id: 4,  name: 'Claritin 10mg',     category: 'Antihistamine',supplier_id: 4, price: 35.00,  stock: 60,  expiry: '2027-01-31', image: 'Claritin.avif' },
    { medicine_id: 5,  name: 'Tamiflu 75mg',      category: 'Antiviral',    supplier_id: 2, price: 185.00, stock: 20,  expiry: '2026-03-20', image: 'Tamiflu.webp' },
    { medicine_id: 6,  name: 'Centrum Silver',    category: 'Vitamin',      supplier_id: 3, price: 42.00,  stock: 90,  expiry: '2027-08-01', image: 'Centrum.jpg' },
    { medicine_id: 7,  name: 'Mefenamic Acid',    category: 'Analgesic',    supplier_id: 3, price: 7.50,   stock: 150, expiry: '2026-10-15', image: 'Mefenamic.webp' },
    { medicine_id: 8,  name: 'Losartan 50mg',     category: 'Other',        supplier_id: 5, price: 22.00,  stock: 3,   expiry: '2025-11-30', image: 'Losartan.webp' },
    { medicine_id: 9,  name: 'Vitamin C 500mg',   category: 'Vitamin',      supplier_id: 3, price: 5.00,   stock: 300, expiry: '2027-12-01', image: 'VitamenC.jpg' },
    { medicine_id: 10, name: 'Cetirizine 10mg',   category: 'Antihistamine',supplier_id: 4, price: 18.00,  stock: 45,  expiry: '2026-07-20', image: 'Cetirizine.jpg' },
  ],

  // ── CUSTOMERS ────────────────────────────────────────
  customers: [
    { customer_id: 1, name: 'Maria Santos',   contact: '0917-123-4567', address: 'Lahug, Cebu City' },
    { customer_id: 2, name: 'Juan dela Cruz', contact: '0918-234-5678', address: 'Mandaue City, Cebu' },
    { customer_id: 3, name: 'Ana Reyes',      contact: '0919-345-6789', address: 'Talisay City, Cebu' },
    { customer_id: 4, name: 'Pedro Bautista', contact: '0920-456-7890', address: 'Lapu-Lapu City, Cebu' },
    { customer_id: 5, name: 'Rosa Garcia',    contact: '0921-567-8901', address: 'Minglanilla, Cebu' },
    { customer_id: 6, name: 'Walk-in Patient',contact: 'N/A',           address: 'N/A' },
  ],

  // ── TRANSACTIONS ─────────────────────────────────────
  transactions: [
    { txn_id: 1,  customer_id: 1, medicine_id: 1,  qty: 10, unit_price: 8.00,   total: 80.00,   status: 'Completed', order_status: 'Received', date: '2026-05-01 09:12' },
    { txn_id: 2,  customer_id: 2, medicine_id: 5,  qty: 2,  unit_price: 185.00, total: 370.00,  status: 'Completed', order_status: 'Received', date: '2026-05-02 10:35' },
    { txn_id: 3,  customer_id: 3, medicine_id: 4,  qty: 3,  unit_price: 35.00,  total: 105.00,  status: 'Completed', order_status: 'In Delivery', date: '2026-05-03 11:00' },
    { txn_id: 4,  customer_id: 4, medicine_id: 7,  qty: 20, unit_price: 7.50,   total: 150.00,  status: 'Completed', order_status: 'Processing', date: '2026-05-05 14:20' },
    { txn_id: 5,  customer_id: 1, medicine_id: 9,  qty: 5,  unit_price: 5.00,   total: 25.00,   status: 'Completed', order_status: 'Received', date: '2026-05-07 08:55' },
    { txn_id: 6,  customer_id: 5, medicine_id: 6,  qty: 2,  unit_price: 42.00,  total: 84.00,   status: 'Pending',   order_status: 'Processing', date: '2026-05-10 15:40' },
    { txn_id: 7,  customer_id: 6, medicine_id: 3,  qty: 4,  unit_price: 12.00,  total: 48.00,   status: 'Completed', order_status: 'Received', date: '2026-05-12 09:05' },
    { txn_id: 8,  customer_id: 2, medicine_id: 10, qty: 1,  unit_price: 18.00,  total: 18.00,   status: 'Refunded',  order_status: 'Cancelled', date: '2026-05-14 13:30' },
    { txn_id: 9,  customer_id: 3, medicine_id: 2,  qty: 6,  unit_price: 15.50,  total: 93.00,   status: 'Completed', order_status: 'Received', date: '2026-05-16 10:15' },
    { txn_id: 10, customer_id: 4, medicine_id: 8,  qty: 30, unit_price: 22.00,  total: 660.00,  status: 'Completed', order_status: 'Processing', date: '2026-05-18 16:45' },
  ],

  _txnCounter: 11,
  _medCounter: 11,
  _custCounter: 7,
  _supCounter: 6,

  // ── Helpers ──────────────────────────────────────────
<<<<<<< HEAD
  getSupplier(id) { return this.suppliers.find(s => s.supplier_id == id) || null; },
  getMedicine(id)  { return this.medicines.find(m => m.medicine_id == id) || null; },
  getCustomer(id)  { return this.customers.find(c => c.customer_id == id) || null; },
=======
  getSupplier(id) { return this.suppliers.find(s => s.supplier_id === id) || null; },
  getMedicine(id)  { return this.medicines.find(m => m.medicine_id === id) || null; },
  getCustomer(id)  { return this.customers.find(c => c.customer_id === id) || null; },
>>>>>>> dc703e61d1c000ce5dc5e3cdf295969bee12f36a

  totalRevenue() {
    return this.transactions
      .filter(t => t.status === 'Completed')
      .reduce((sum, t) => sum + t.total, 0);
  },

  customerPurchaseCount(id) {
    return this.transactions.filter(t => t.customer_id === id && t.status === 'Completed').length;
  },

  nowString() {
    const d = new Date();
    const pad = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },
};
