# BillMate - German/EU Compliant Invoice SaaS

A production-ready SaaS platform for generating legally-compliant invoices and AI-powered proposals with German & EU tax support.

## 🇩🇪 German/EU Compliance Features (NEW!)

- **German Tax Compliance** - Kleinunternehmer (§19 UStG), EU Reverse Charge (§13b UStG)
- **Automatic VAT Calculation** - 4 scenarios (Kleinunternehmer, reverse charge, standard 19%, export)
- **Sequential Invoice Numbering** - Legal format (2024-0001, 2024-0002, etc.)
- **Multi-Language Support** - English & German UI, invoices, and AI proposals
- **Professional PDFs** - German-compliant layout with all legal requirements
- **Business Settings** - VAT numbers, tax IDs, addresses, bank details

## 🎯 Core Features

- **User Authentication** - Secure JWT-based auth
- **Client Management** - Create and manage clients with EU VAT support
- **Invoice Generator** - Create itemized invoices with automatic VAT calculation & PDF export
- **AI Proposals** - Generate professional proposals in English or German using OpenAI
- **Subscription Plans** - Free (3 invoices/month) & Pro (unlimited + AI)
- **Stripe Integration** - Automated subscription management

---

## 🚀 NEW: German/EU Implementation

**Version 2.0 includes complete German & EU compliance!**

### Quick Start Guides:
1. **[START_HERE.md](START_HERE.md)** - Complete overview & what's new (15 min read)
2. **[VISUAL_GUIDE.md](VISUAL_GUIDE.md)** - Visual 5-minute overview
3. **[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)** - Step-by-step setup (20 pages)
4. **[CHECKLIST.md](CHECKLIST.md)** - Track your implementation progress (18 pages)
5. **[COMMANDS.md](COMMANDS.md)** - Quick command reference (12 pages)
6. **[ARCHITECTURE.md](ARCHITECTURE.md)** - System design & technical details (25 pages)

### What's New:
- ✅ VAT calculation engine (368 lines of logic)
- ✅ German-compliant PDF generator (450+ lines)
- ✅ Multi-language AI service
- ✅ Database migration with 40+ new columns
- ✅ i18n infrastructure (EN/DE)
- ✅ Settings page for business info
- ✅ 90+ pages of documentation

**Time to implement:** 4-6 hours with guides

---

## 🏗 Tech Stack

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Auth**: JWT
- **Payments**: Stripe
- **AI**: OpenAI API
- **PDF**: PDFKit

## 📦 Project Structure

```
BillMate/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── middleware/     # Auth & validation middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Business logic
│   │   ├── services/       # External services (Stripe, OpenAI, PDF)
│   │   └── app.js          # Express app setup
│   ├── .env.example
│   └── package.json
│
└── frontend/               # React Vite app
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   ├── services/       # API service layer
    │   ├── context/        # React context (auth)
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Stripe account
- OpenAI API key

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb invoiceai

# Or using psql
psql -U postgres
CREATE DATABASE invoiceai;
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run init-db    # Initialize database schema
npm run dev        # Start dev server on port 5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with backend URL
npm run dev        # Start dev server on port 5173
```

### 4. Environment Variables

**Backend (.env)**:
```
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/invoiceai
JWT_SECRET=your-super-secret-jwt-key-change-this
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
OPENAI_API_KEY=sk-...
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env)**:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

## 📊 Database Schema

- **users** - User accounts
- **clients** - Client contacts
- **invoices** - Invoice records
- **invoice_items** - Line items
- **proposals** - AI-generated proposals
- **subscriptions** - Stripe subscription tracking

## 💰 Subscription Plans

- **Free**: 3 invoices per month
- **Pro** (€19/month): Unlimited invoices + AI proposals

## 🔧 Build Order

1. ✅ Project structure & configuration
2. ✅ Database schema & models
3. ✅ Authentication system
4. ✅ Core API endpoints (clients, invoices)
5. ✅ Stripe integration
6. ✅ OpenAI service
7. ✅ PDF generation
8. ✅ Frontend UI & routing
9. ✅ API integration
10. ✅ Testing & deployment prep

## 📦 Deployment

### Backend (Render/Railway/Heroku)

```bash
# Build command
npm install

# Start command
npm start

# Add environment variables in platform dashboard
```

### Frontend (Vercel/Netlify)

```bash
# Build command
npm run build

# Output directory
dist

# Add environment variables
```

### Database (Render/Railway/Supabase)

- Create PostgreSQL instance
- Run init-db script
- Update DATABASE_URL

## 🔐 Security Checklist

- ✅ JWT tokens with expiration
- ✅ Password hashing (bcrypt)
- ✅ Input validation
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Stripe webhook signature verification

## 📈 Reaching €500/month

**Target**: 26 Pro subscribers @ €19/month

**Growth Strategy**:
1. Launch on Product Hunt, IndieHackers
2. SEO blog content (invoice templates, freelance tips)
3. Free invoice template lead magnet
4. Twitter/LinkedIn organic content
5. Referral program (1 month free)

## 🛠 Available Scripts

**Backend**:
- `npm run dev` - Development server with nodemon
- `npm start` - Production server
- `npm run init-db` - Initialize database

**Frontend**:
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview production build

## 📝 License

MIT - Build and sell as you wish!
# BillMate
