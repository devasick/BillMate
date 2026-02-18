# 🏗️ Architecture Overview - German/EU Compliance

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                     http://localhost:5173                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Dashboard  │  │   Invoices   │  │   Settings   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  ┌──────────────────────────────────────────────────┐          │
│  │          i18n (react-i18next)                     │          │
│  │  EN ⟷ DE translations, Language switcher         │          │
│  └──────────────────────────────────────────────────┘          │
│                                                                  │
│  ┌──────────────────────────────────────────────────┐          │
│  │          Axios API Client                         │          │
│  │  JWT auth, Error handling, Interceptors          │          │
│  └──────────────────────────────────────────────────┘          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS/REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js/Express)                   │
│                     http://localhost:5000                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                    API ROUTES                              │ │
│  │  /api/auth    /api/invoices    /api/users                 │ │
│  │  /api/clients /api/proposals   /api/subscriptions         │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              │                                   │
│  ┌───────────────────────────▼───────────────────────────────┐ │
│  │                   MIDDLEWARE                               │ │
│  │  🔐 JWT Auth  │  🛡️ Rate Limit  │  ✅ Validation         │ │
│  │  🌍 i18n     │  🔒 Helmet      │  💰 Subscription Check │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              │                                   │
│  ┌───────────────────────────▼───────────────────────────────┐ │
│  │                   CONTROLLERS                              │ │
│  │  📝 invoiceController.js (with VAT logic)                 │ │
│  │  👤 authController.js                                     │ │
│  │  👥 clientController.js                                   │ │
│  │  📄 proposalController.js                                 │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              │                                   │
│  ┌───────────────────────────▼───────────────────────────────┐ │
│  │                   SERVICES                                 │ │
│  │  🧮 vatCalculator.js     - VAT calculation logic          │ │
│  │  📄 pdfService.js        - German-compliant PDFs          │ │
│  │  🤖 openaiService.js     - Multi-language AI              │ │
│  │  💳 stripeService.js     - Subscription management        │ │
│  │  🌍 i18n/config.js       - Translation service            │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              │                                   │
│  ┌───────────────────────────▼───────────────────────────────┐ │
│  │                    MODELS                                  │ │
│  │  User.js    Client.js    Invoice.js                       │ │
│  │  Proposal.js    Subscription.js                           │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              │                                   │
└──────────────────────────────┼───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    POSTGRESQL DATABASE                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  users   │  │ clients  │  │ invoices │  │invoice_items │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘  │
│                                                                  │
│  ┌──────────┐  ┌──────────────┐  ┌─────────────────────────┐  │
│  │proposals │  │subscriptions │  │  invoice_sequences      │  │
│  └──────────┘  └──────────────┘  └─────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                            │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  💳 Stripe API          🤖 OpenAI API                            │
│  Subscriptions           AI Proposal Generation                   │
│  Webhooks                Multi-language prompts                   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: Creating an Invoice

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. USER INPUT (Frontend)                                            │
│    - Select client                                                  │
│    - Add line items                                                 │
│    - Click "Create Invoice"                                         │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 2. API REQUEST                                                       │
│    POST /api/invoices                                               │
│    {                                                                │
│      client_id: 5,                                                  │
│      items: [                                                       │
│        {description: "Web Design", quantity: 1, unit_price: 1000}   │
│      ]                                                              │
│    }                                                                │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 3. AUTHENTICATION (Middleware)                                      │
│    ✅ Verify JWT token                                              │
│    ✅ Load user data                                                │
│    ✅ Check subscription limits                                     │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 4. CONTROLLER (invoiceController.js)                                │
│    📥 Receive request                                               │
│    🔍 Fetch user details                                            │
│    🔍 Fetch client details                                          │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 5. VAT CALCULATION (vatCalculator.js)                               │
│                                                                      │
│    determineVatType(user, client)                                   │
│    ├─ user.is_kleinunternehmer? → 0% VAT + legal note             │
│    ├─ EU B2B with VAT IDs? → 0% VAT + reverse charge              │
│    ├─ Export (non-EU)? → 0% VAT                                   │
│    └─ else → 19% VAT (German standard)                            │
│                                                                      │
│    calculateInvoiceTotals(items, vatType)                          │
│    ├─ For each item:                                                │
│    │  ├─ net_amount = quantity × unit_price                        │
│    │  ├─ vat_amount = net_amount × (vat_rate / 100)               │
│    │  └─ gross_amount = net_amount + vat_amount                    │
│    └─ Return totals                                                 │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 6. INVOICE NUMBERING (vatCalculator.js)                             │
│                                                                      │
│    generateInvoiceNumber(pool, userId)                              │
│    ├─ Get current year (2024)                                       │
│    ├─ Query invoice_sequences table                                 │
│    ├─ Increment last_sequence                                       │
│    └─ Return "2024-0042"                                            │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 7. DATABASE INSERT (Invoice model)                                  │
│                                                                      │
│    INSERT INTO invoices (                                           │
│      user_id, client_id, invoice_number,                            │
│      invoice_date, service_date_start, service_date_end,            │
│      items, net_amount, vat_amount, gross_amount,                   │
│      vat_type, reverse_charge, kleinunternehmer_note,               │
│      language, currency, status                                     │
│    ) VALUES (...)                                                   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 8. RESPONSE                                                          │
│    {                                                                │
│      message: "Invoice created successfully",                       │
│      invoice: {                                                     │
│        id: 42,                                                      │
│        invoice_number: "2024-0042",                                 │
│        net_amount: 1000.00,                                         │
│        vat_amount: 190.00,                                          │
│        gross_amount: 1190.00,                                       │
│        vat_type: "standard"                                         │
│      }                                                              │
│    }                                                                │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 9. FRONTEND UPDATE                                                   │
│    ✅ Show success message                                          │
│    ✅ Redirect to invoice view                                      │
│    ✅ Option to download PDF                                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## VAT Calculation Decision Tree

```
                     ┌──────────────────┐
                     │  Create Invoice  │
                     └────────┬─────────┘
                              │
                              ▼
                ┌──────────────────────────────┐
                │ Load User & Client Details   │
                └─────────────┬────────────────┘
                              │
                              ▼
                   ┌──────────────────────┐
                   │ is_kleinunternehmer? │
                   └─────────┬────────────┘
                             │
                ┌────────────┼────────────┐
                │ YES                     │ NO
                ▼                         ▼
    ┌────────────────────┐    ┌──────────────────────────┐
    │ VAT = 0%           │    │ Both in EU?              │
    │ + Legal Note       │    │ Different countries?     │
    │ (§19 UStG)         │    │ Client has VAT ID?       │
    └────────────────────┘    └─────────┬────────────────┘
                                        │
                              ┌─────────┼─────────┐
                              │ YES               │ NO
                              ▼                   ▼
                  ┌────────────────────┐   ┌──────────────────┐
                  │ VAT = 0%           │   │ Client in EU?    │
                  │ + Reverse Charge   │   └─────┬────────────┘
                  │ (§13b UStG)        │         │
                  └────────────────────┘         │
                                       ┌─────────┼─────────┐
                                       │ YES               │ NO
                                       ▼                   ▼
                             ┌──────────────────┐   ┌────────────────┐
                             │ VAT = 19%        │   │ VAT = 0%       │
                             │ (German B2C)     │   │ (Export)       │
                             └──────────────────┘   └────────────────┘
```

---

## Database Schema (Key Tables)

### users
```sql
┌──────────────────────┬──────────────┬──────────────────────────────┐
│ Column               │ Type         │ Description                   │
├──────────────────────┼──────────────┼──────────────────────────────┤
│ id                   │ SERIAL       │ Primary key                   │
│ name                 │ VARCHAR(100) │ User/owner name               │
│ email                │ VARCHAR(255) │ Login email                   │
│ password_hash        │ VARCHAR(255) │ Bcrypt hash                   │
│ company              │ VARCHAR(255) │ Business name                 │
│ language            │ VARCHAR(5)   │ Preferred language (en/de)    │
│ country             │ VARCHAR(2)   │ Country code (DE, FR, etc.)   │
│ vat_number          │ VARCHAR(50)  │ VAT identification number     │
│ tax_id              │ VARCHAR(50)  │ Tax ID / Steuernummer         │
│ address             │ TEXT         │ Business address              │
│ city                │ VARCHAR(100) │ City                          │
│ postal_code         │ VARCHAR(20)  │ Postal/ZIP code               │
│ is_kleinunternehmer │ BOOLEAN      │ Small business (§19 UStG)     │
│ bank_name           │ VARCHAR(100) │ Bank name                     │
│ bank_iban           │ VARCHAR(50)  │ IBAN                          │
│ bank_bic            │ VARCHAR(20)  │ BIC/SWIFT                     │
│ created_at          │ TIMESTAMP    │ Registration date             │
└──────────────────────┴──────────────┴──────────────────────────────┘
```

### invoices
```sql
┌──────────────────────┬──────────────┬──────────────────────────────┐
│ Column               │ Type         │ Description                   │
├──────────────────────┼──────────────┼──────────────────────────────┤
│ id                   │ SERIAL       │ Primary key                   │
│ user_id              │ INTEGER      │ FK → users                    │
│ client_id            │ INTEGER      │ FK → clients                  │
│ invoice_number       │ VARCHAR(50)  │ Sequential number (2024-0001) │
│ invoice_date         │ DATE         │ Invoice issue date            │
│ service_date_start   │ DATE         │ Service period start          │
│ service_date_end     │ DATE         │ Service period end            │
│ items                │ JSONB        │ Array of line items           │
│ net_amount           │ DECIMAL      │ Total before VAT              │
│ vat_amount           │ DECIMAL      │ Total VAT                     │
│ gross_amount         │ DECIMAL      │ Total including VAT           │
│ total                │ DECIMAL      │ Same as gross_amount          │
│ currency             │ VARCHAR(3)   │ EUR, USD, etc.                │
│ vat_type             │ VARCHAR(20)  │ standard/kleinunternehmer/... │
│ reverse_charge       │ BOOLEAN      │ EU reverse charge applies     │
│ kleinunternehmer_note│ BOOLEAN      │ Show §19 UStG note            │
│ language             │ VARCHAR(5)   │ Invoice language (en/de)      │
│ payment_terms        │ TEXT         │ Payment conditions            │
│ status               │ VARCHAR(20)  │ draft/sent/paid/overdue       │
│ created_at           │ TIMESTAMP    │ Creation timestamp            │
└──────────────────────┴──────────────┴──────────────────────────────┘
```

### invoice_sequences
```sql
┌──────────────────────┬──────────────┬──────────────────────────────┐
│ Column               │ Type         │ Description                   │
├──────────────────────┼──────────────┼──────────────────────────────┤
│ id                   │ SERIAL       │ Primary key                   │
│ user_id              │ INTEGER      │ FK → users                    │
│ year                 │ INTEGER      │ Year (2024, 2025, etc.)       │
│ last_sequence        │ INTEGER      │ Last used number in this year │
│ created_at           │ TIMESTAMP    │ Creation timestamp            │
│                      │              │                               │
│ UNIQUE(user_id, year)│              │ One sequence per user/year    │
└──────────────────────┴──────────────┴──────────────────────────────┘
```

---

## File Structure

```
InvoiceAI/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js              # PostgreSQL connection
│   │   │   ├── initDb.js                # Initial schema setup
│   │   │   ├── runMigrations.js         # Migration runner
│   │   │   └── migrations/
│   │   │       └── 001_eu_compliance.sql # EU compliance migration
│   │   │
│   │   ├── models/
│   │   │   ├── User.js                   # User CRUD
│   │   │   ├── Client.js                 # Client CRUD
│   │   │   ├── Invoice.js                # Invoice CRUD
│   │   │   ├── Proposal.js               # Proposal CRUD
│   │   │   └── Subscription.js           # Subscription CRUD
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js         # Login/register
│   │   │   ├── clientController.js       # Client management
│   │   │   ├── invoiceController.js      # 🆕 With VAT logic
│   │   │   ├── proposalController.js     # Proposal generation
│   │   │   └── subscriptionController.js # Stripe integration
│   │   │
│   │   ├── services/
│   │   │   ├── pdfService.js             # 🆕 German-compliant PDFs
│   │   │   ├── openaiService.js          # 🆕 Multi-language AI
│   │   │   └── stripeService.js          # Stripe API wrapper
│   │   │
│   │   ├── utils/
│   │   │   └── vatCalculator.js          # 🆕 VAT calculation logic
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.js                   # JWT verification
│   │   │   ├── subscription.js           # Plan checks
│   │   │   └── validation.js             # Input validation
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.js                   # Auth endpoints
│   │   │   ├── clients.js                # Client endpoints
│   │   │   ├── invoices.js               # Invoice endpoints
│   │   │   ├── proposals.js              # Proposal endpoints
│   │   │   ├── subscriptions.js          # Subscription endpoints
│   │   │   └── users.js                  # 🆕 Settings endpoint
│   │   │
│   │   ├── i18n/
│   │   │   ├── config.js                 # 🆕 i18n configuration
│   │   │   └── locales/
│   │   │       ├── en/common.json        # 🆕 English translations
│   │   │       └── de/common.json        # 🆕 German translations
│   │   │
│   │   ├── app.js                        # Express app setup
│   │   └── server.js                     # Server entry point
│   │
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Clients.jsx
│   │   │   ├── Invoices.jsx
│   │   │   ├── CreateInvoice.jsx
│   │   │   ├── ViewInvoice.jsx
│   │   │   ├── Proposals.jsx
│   │   │   ├── CreateProposal.jsx
│   │   │   ├── ViewProposal.jsx
│   │   │   ├── Pricing.jsx
│   │   │   └── Settings.jsx              # 🆕 Business settings
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   └── LanguageSwitcher.jsx      # 🆕 Language toggle
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx           # Auth state
│   │   │
│   │   ├── services/
│   │   │   └── api.js                    # Axios instance
│   │   │
│   │   ├── i18n/
│   │   │   ├── config.js                 # 🆕 i18n configuration
│   │   │   └── locales/
│   │   │       ├── en.json               # 🆕 English UI text
│   │   │       └── de.json               # 🆕 German UI text
│   │   │
│   │   ├── App.jsx                       # Router setup
│   │   ├── main.jsx                      # Entry point
│   │   └── index.css                     # Tailwind styles
│   │
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── Documentation/
    ├── README.md                          # Main documentation
    ├── QUICKSTART.md                      # Quick start guide
    ├── DEPLOYMENT.md                      # Deployment instructions
    ├── API.md                             # API reference
    ├── REFACTOR_PLAN.md                   # Refactor planning doc
    ├── REFACTOR_SUMMARY.md                # 🆕 Implementation summary
    ├── IMPLEMENTATION_GUIDE.md            # 🆕 Step-by-step guide
    ├── COMMANDS.md                        # 🆕 Command reference
    └── ARCHITECTURE.md                    # 🆕 This file
```

**Legend:**
- 🆕 = New file added in this refactor
- ✨ = Significantly updated file

---

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
├─────────────────────────────────────────────────────────────────┤
│ ⚛️  React 18.2.0          - UI framework                        │
│ ⚡ Vite 5.0.11           - Build tool                           │
│ 🎨 TailwindCSS 3.4.1     - Styling                              │
│ 🌐 react-i18next         - Internationalization (NEW)           │
│ 🔄 React Router 6        - Client routing                       │
│ 📡 Axios                 - HTTP client                          │
│ 🎯 Lucide React          - Icons                                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
├─────────────────────────────────────────────────────────────────┤
│ 🟢 Node.js 18+           - Runtime                              │
│ 🚂 Express 4.18.2        - Web framework                        │
│ 🐘 PostgreSQL 14+        - Database                             │
│ 🔐 JWT                   - Authentication                       │
│ 🔒 bcryptjs              - Password hashing                     │
│ 🌐 i18next               - Internationalization (NEW)           │
│ 🧮 vatCalculator (NEW)   - VAT calculation logic                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      INTEGRATIONS                                │
├─────────────────────────────────────────────────────────────────┤
│ 💳 Stripe                - Subscription payments                │
│ 🤖 OpenAI GPT-3.5       - AI proposal generation               │
│ 📄 PDFKit               - PDF generation                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        SECURITY                                  │
├─────────────────────────────────────────────────────────────────┤
│ 🛡️  Helmet.js            - HTTP headers                         │
│ 🚦 Rate Limiting         - DoS protection                       │
│ ✅ Express Validator     - Input validation                     │
│ 🔐 CORS                  - Cross-origin security                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          PRODUCTION                              │
└─────────────────────────────────────────────────────────────────┘

  ┌──────────────────┐
  │   Vercel CDN     │  ← Frontend (Static files)
  │   (Frontend)     │     - React build
  └────────┬─────────┘     - Global edge network
           │                - Auto-scaling
           │ HTTPS
           ▼
  ┌──────────────────┐
  │  Render.com      │  ← Backend API
  │  (Backend)       │     - Node.js server
  └────────┬─────────┘     - Auto-deploy from Git
           │                - Health checks
           │                - Environment variables
           ▼
  ┌──────────────────┐
  │  Render.com      │  ← PostgreSQL Database
  │  (Database)      │     - Managed PostgreSQL
  └────────┬─────────┘     - Automatic backups
           │                - Connection pooling
           │
           ├──────────────► Stripe (Webhooks)
           │
           └──────────────► OpenAI API


Alternative: AWS/DigitalOcean

  ┌──────────────────┐
  │  CloudFront CDN  │  ← Frontend
  │  + S3 Bucket     │
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │  EC2/Droplet     │  ← Backend + Database
  │  + Nginx         │     - PM2 process manager
  └──────────────────┘     - SSL with Let's Encrypt
```

---

## Security Model

```
┌─────────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                          │
└─────────────────────────────────────────────────────────────────┘

1. User Registration
   ├─ Password hashed with bcrypt (10 rounds)
   ├─ Stored in database (never plain text)
   └─ JWT token issued

2. User Login
   ├─ Compare hash with bcrypt.compare()
   ├─ Generate JWT with 7-day expiry
   └─ Return token to client

3. Protected Routes
   ├─ Extract token from Authorization header
   ├─ Verify JWT signature
   ├─ Check expiry
   └─ Load user from database

4. Rate Limiting
   ├─ 100 requests per 15 minutes
   ├─ Per IP address
   └─ Prevents brute force

┌─────────────────────────────────────────────────────────────────┐
│                        DATA SECURITY                             │
└─────────────────────────────────────────────────────────────────┘

✅ SQL Injection Prevention
   - Parameterized queries (pg)
   - Never concatenate user input

✅ XSS Prevention
   - React auto-escapes by default
   - Content-Security-Policy headers

✅ CSRF Prevention
   - SameSite cookies
   - Token-based auth (not cookies)

✅ Sensitive Data
   - Passwords: bcrypt hashed
   - Tokens: JWT signed
   - API keys: Environment variables
```

---

## Monitoring & Logging

```
┌─────────────────────────────────────────────────────────────────┐
│                           LOGGING                                │
└─────────────────────────────────────────────────────────────────┘

Backend Logs:
  ├─ console.log() → stdout
  ├─ console.error() → stderr
  └─ Render/PM2 captures logs

Frontend Errors:
  ├─ Axios interceptor catches API errors
  ├─ React Error Boundaries (optional)
  └─ Browser console

Database:
  ├─ Query errors logged
  └─ Slow query monitoring (optional)

Recommended Tools:
  ├─ Sentry (error tracking)
  ├─ LogRocket (session replay)
  └─ Datadog (APM)
```

---

## Performance Considerations

```
┌─────────────────────────────────────────────────────────────────┐
│                         OPTIMIZATION                             │
└─────────────────────────────────────────────────────────────────┘

Database:
  ✅ Indexes on user_id, client_id, invoice_number
  ✅ Connection pooling (pg)
  ⚠️  N+1 queries avoided (joins)
  ⚠️  JSONB for flexible invoice items

API:
  ✅ Rate limiting prevents abuse
  ✅ Compression middleware (gzip)
  ⚠️  Consider caching frequent queries
  ⚠️  Pagination for large lists

Frontend:
  ✅ Code splitting (React Router)
  ✅ Vite build optimization
  ✅ Lazy loading routes
  ⚠️  Consider React.memo for heavy components

PDFs:
  ⚠️  Generated on-demand (CPU intensive)
  💡 Consider caching generated PDFs
  💡 Background job queue for bulk generation
```

---

## Scaling Roadmap

```
┌─────────────────────────────────────────────────────────────────┐
│         CURRENT (MVP) → GROWTH → ENTERPRISE                      │
└─────────────────────────────────────────────────────────────────┘

Phase 1: MVP (Current)
  ├─ Single region deployment
  ├─ Monolithic backend
  ├─ Direct database access
  └─ ✅ Handles ~100 concurrent users

Phase 2: Growth (1000+ users)
  ├─ Add Redis for session caching
  ├─ Implement job queue (Bull/BullMQ)
  ├─ CDN for static assets
  ├─ Database read replicas
  └─ Horizontal scaling (multiple instances)

Phase 3: Enterprise (10,000+ users)
  ├─ Microservices architecture
  │  ├─ Invoice service
  │  ├─ PDF generation service
  │  ├─ AI service
  │  └─ Payment service
  ├─ Message queue (RabbitMQ/SQS)
  ├─ Elasticsearch for search
  ├─ Multi-region deployment
  └─ Load balancer (AWS ALB/Nginx)
```

---

**Questions?**

- Technical issues → Check [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
- Commands → See [COMMANDS.md](COMMANDS.md)
- Feature overview → Read [REFACTOR_SUMMARY.md](REFACTOR_SUMMARY.md)
