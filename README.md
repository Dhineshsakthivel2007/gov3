# SmartMod — Modular SaaS Digital Adoption Platform for SMEs

SmartMod helps Small and Medium Enterprises move from paper records to digital tools using **incremental adoption**. Start with one module, add more as you grow.

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (https://nodejs.org)
- **MongoDB** running locally on port 27017 (https://www.mongodb.com/try/download/community)

### 1. Clone/Download the Project
```bash
cd /path/to/gow
```

### 2. Start the Backend
```bash
cd server
npm install
node seed.js        # Seeds sample data (run once)
node server.js      # Starts API on http://localhost:5000
```

### 3. Start the Frontend (in a new terminal)
```bash
cd client
npm install
npm run dev         # Starts Vite dev server on http://localhost:5173
```

### 4. Open in Browser
Navigate to **http://localhost:5173**

**Demo Login:**
- Email: `demo@smartmod.com`
- Password: `demo123`

---

## 📦 Folder Structure

```
gow/
├── server/                    # Backend (Node.js + Express)
│   ├── server.js              # Entry point
│   ├── seed.js                # Sample data seeder
│   ├── .env                   # Environment config
│   └── modules/               # Modular architecture
│       ├── auth/              # JWT auth (register, login, protect)
│       │   ├── model.js
│       │   ├── controller.js
│       │   └── routes.js
│       ├── crm/               # Customer management
│       │   ├── model.js
│       │   ├── controller.js
│       │   └── routes.js
│       ├── inventory/         # Item/stock management
│       │   ├── model.js
│       │   ├── controller.js
│       │   └── routes.js
│       ├── billing/           # Invoices + PDF generation
│       │   ├── model.js
│       │   ├── controller.js
│       │   └── routes.js
│       ├── dashboard/         # Business metrics
│       │   ├── controller.js
│       │   └── routes.js
│       ├── export/            # CSV data export
│       │   ├── controller.js
│       │   └── routes.js
│       ├── hr/                # 🔒 Placeholder (coming soon)
│       └── reports/           # 🔒 Placeholder (coming soon)
│
├── client/                    # Frontend (React + Tailwind)
│   ├── src/
│   │   ├── App.jsx            # Router & route definitions
│   │   ├── main.jsx           # Entry point
│   │   ├── index.css          # Tailwind + custom styles
│   │   ├── api.js             # Axios client with JWT
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Auth state management
│   │   │   └── LanguageContext.jsx # i18n (English/Tamil)
│   │   ├── components/
│   │   │   ├── Layout.jsx     # Sidebar + content layout
│   │   │   └── Sidebar.jsx    # Navigation sidebar
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ComingSoon.jsx
│   │   │   ├── Pricing.jsx
│   │   │   ├── customers/
│   │   │   │   ├── CustomerList.jsx
│   │   │   │   └── CustomerForm.jsx
│   │   │   ├── inventory/
│   │   │   │   ├── ItemList.jsx
│   │   │   │   └── ItemForm.jsx
│   │   │   └── invoices/
│   │   │       ├── InvoiceList.jsx
│   │   │       ├── InvoiceCreate.jsx
│   │   │       └── InvoiceDetail.jsx
│   │   └── i18n/
│   │       ├── en.json        # English labels
│   │       └── ta.json        # Tamil labels
│   └── tailwind.config.js
└── README.md
```

---

## ✨ Features

### A. User Authentication
- Register with name, email, password
- Login with JWT token
- Protected routes (auto-redirect if not logged in)
- Role: Owner

### B. Customer Management
- Add, edit, delete customers
- Fields: name, phone, email, address
- Searchable list with responsive table

### C. Inventory Management
- Add, edit, delete items
- Fields: name, price, quantity, unit, low stock threshold
- Low stock alerts with visual badges
- Card grid layout (mobile-friendly)

### D. Invoice System (Main Feature)
- Create invoice: select customer, add multiple items
- Auto-calculate totals per line and grand total
- Auto-deduct stock on invoice creation
- Mark invoices as paid/unpaid
- Download invoice as PDF
- View invoice detail with line items

### E. Dashboard
- Today's sales total
- Total revenue (from paid invoices)
- Pending payments count and amount
- Low stock items list
- Recent invoices table

### F. SaaS Features (Demo)
- Pricing page (Free / Pro comparison)
- CSV data export (customers, items, invoices)
- Coming Soon modules page

### G. Internationalization
- English (default) and Tamil labels
- Toggle language from the sidebar

---

## 🗄️ Database Schema

| Collection | Fields |
|------------|--------|
| **User**   | name, email, password (hashed), role |
| **Customer** | name, phone, email, address, createdBy |
| **Item**   | name, price, quantity, unit, lowStockThreshold, createdBy |
| **Invoice** | invoiceNumber, customer (ref), items[], subtotal, total, status, notes, createdBy |

---

## 🔗 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET/POST | `/api/customers` | List / Create customer |
| GET/PUT/DELETE | `/api/customers/:id` | Read / Update / Delete |
| GET/POST | `/api/items` | List / Create item |
| GET | `/api/items/low-stock` | Low stock items |
| GET/PUT/DELETE | `/api/items/:id` | Read / Update / Delete |
| GET/POST | `/api/invoices` | List / Create invoice |
| GET | `/api/invoices/:id` | View invoice |
| PATCH | `/api/invoices/:id/status` | Mark paid/unpaid |
| GET | `/api/invoices/:id/pdf` | Download PDF |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/export/:type` | Export CSV |

---

## 📝 PPT Explanation Points

1. **Problem**: SMEs in India still rely on paper records, losing data and missing insights
2. **Solution**: SmartMod — a modular digital platform that allows incremental adoption
3. **Architecture**: Modular backend (each feature is a self-contained module)
4. **Core Module**: Sales & Billing with Basic Inventory
5. **Key Features**: Invoice PDF, auto stock deduction, low-stock alerts, dashboard analytics
6. **SaaS Model**: Free tier for starters, Pro tier for growing businesses
7. **Localization**: Tamil language support demonstrates local-language readiness
8. **Tech Stack**: React, Tailwind, Node.js, Express, MongoDB — all beginner-friendly
9. **Scalability**: New modules (HR, Reports, GST) can be added without touching existing code
10. **Demo**: Live working prototype with sample data

---

## 🏗️ Adding a New Module

1. Create a folder: `server/modules/your-module/`
2. Add `model.js` (Mongoose schema), `controller.js` (business logic), `routes.js` (Express router)
3. Mount in `server.js`: `app.use('/api/your-module', require('./modules/your-module/routes'))`
4. Create frontend pages in `client/src/pages/your-module/`
5. Add routes in `App.jsx`
6. Add sidebar link in `Sidebar.jsx`

That's it! The modular architecture makes adding features simple and clean.

---

Built with ❤️ for SMEs by SmartMod
