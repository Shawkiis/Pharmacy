Pharmacy System — PHP Backend Conversion

Setup

1. Initialize the SQLite database (creates `data/pharmacy.db`):

```bash
php -f api/init.php
```

2. Start PHP built-in server from the project root:

```bash
php -S localhost:8000
```

3. Open http://localhost:8000/index.html in your browser.

MySQL / phpMyAdmin (optional)

1. Import `mysql/pharmacy_mysql_dump.sql` into phpMyAdmin (select or create a `pharmacy` database then import).
2. Edit `api/mysql_config.php` with your MySQL credentials.
3. The app automatically creates the default admin user (`admin` / `admin123`) the first time it runs.

After importing into MySQL you can continue using the app via `api/api.php`; the helper script has been removed because admin seeding now happens automatically.

Notes

- The frontend now syncs with the PHP API at `api/api.php?action=...`.
- Available actions used by the UI: `get_all`, `add_medicine`, `delete_medicine`, `add_customer`, `delete_customer`, `add_supplier`, `process_sale`.

# MedCore Pharmacy System

A complete, interactive pharmacy management system with SQL JOIN demonstrations.
No XAMPP, no MySQL, no server required — runs entirely in your browser.

## Files

| File                    | Purpose                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| `index.html`            | Main HTML layout & all pages                                       |
| `style.css`             | Professional light-theme UI                                        |
| `db.js`                 | In-memory database (suppliers, medicines, customers, transactions) |
| `app.js`                | All app logic + SQL JOIN simulations                               |
| `.vscode/settings.json` | Live Server config                                                 |
| `.vscode/launch.json`   | F5 one-click Chrome launch                                         |

## How to Run (One Click)

### Option 1 — Live Server ✅ (Recommended)

1. Open the folder in **VS Code**
2. Make sure the **Live Server** extension is installed (by Ritwick Dey)
3. Open `index.html`
4. Click **"Go Live"** at the bottom-right status bar

### Option 2 — F5 Key

Press **F5** in VS Code → opens in Chrome via `.vscode/launch.json`

### Option 3 — Direct Open

Double-click `index.html` — works immediately, no setup needed.

## Features

### 📊 Dashboard

- Live stats: total medicines, customers, transactions, revenue
- Recent transactions table
- Low stock alerts

### 💊 Medicines

- Add / delete medicines
- Linked to suppliers
- Stock level tracking with color indicators

### 👥 Customers

- Add / delete customers
- Purchase count per customer

### 🏭 Suppliers

- Supplier directory
- Shows how many medicines each supplier provides

### 🛒 New Sale

- Select customer + medicine + quantity
- Auto-calculates unit price and total
- Deducts stock on sale
- Today's sales summary

### 📋 Transaction History

- Full history with JOIN data (customer name, medicine, category, supplier)
- Filter by keyword or status (Completed / Pending / Refunded)
- Live row count

### ⬡ SQL JOIN Queries

All 6 JOIN types demonstrated on real pharmacy data:

| JOIN Type       | Tables                                           | Use Case                                       |
| --------------- | ------------------------------------------------ | ---------------------------------------------- |
| INNER JOIN      | transactions + customers + medicines + suppliers | Full transaction detail                        |
| LEFT JOIN       | medicines ⟕ transactions                         | Revenue per medicine (including unsold)        |
| RIGHT JOIN      | transactions ⟕ customers                         | Spending per customer (including no purchases) |
| FULL OUTER JOIN | medicines ⟗ suppliers                            | All medicines and suppliers with gaps          |
| CROSS JOIN      | customers × medicines                            | Every customer–medicine combination            |
| SELF JOIN       | medicines × medicines                            | Find medicines in the same category            |

## Sample Data Included

- **5 Suppliers** — Unilab, Pfizer, MedoPhil, GlaxoSmithKline, Novartis
- **10 Medicines** — across 6 categories with varied stock levels
- **6 Customers** — including a Walk-in Patient
- **10 Transactions** — Completed, Pending, and Refunded statuses
