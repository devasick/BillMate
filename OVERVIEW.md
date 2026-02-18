# 📁 Project Structure Overview

```
BillMate/
│
├── 📄 README.md                 # Main documentation
├── 📄 QUICKSTART.md            # Quick setup guide
├── 📄 DEPLOYMENT.md            # Production deployment
├── 📄 BUILD_ORDER.md           # Step-by-step build guide
├── 📄 API.md                   # API documentation
├── 📄 ROADMAP.md               # Product roadmap
├── 📄 CONTRIBUTING.md          # Contribution guidelines
├── 📄 LICENSE                  # MIT License
├── 📄 .gitignore               # Git ignore rules
├── 📄 docker-compose.yml       # Docker setup (optional)
├── 🔧 setup.sh                 # Setup script
│
├── 📂 backend/                 # Node.js + Express API
│   ├── 📄 package.json         # Dependencies
│   ├── 📄 .env.example         # Environment template
│   │
│   └── 📂 src/
│       ├── 📄 server.js        # Server entry point
│       ├── 📄 app.js           # Express app setup
│       │
│       ├── 📂 config/
│       │   ├── database.js     # PostgreSQL connection
│       │   └── initDb.js       # Database schema creation
│       │
│       ├── 📂 models/
│       │   ├── User.js         # User model
│       │   ├── Client.js       # Client model
│       │   ├── Invoice.js      # Invoice model
│       │   ├── Proposal.js     # Proposal model
│       │   └── Subscription.js # Subscription model
│       │
│       ├── 📂 middleware/
│       │   ├── auth.js         # JWT authentication
│       │   ├── subscription.js # Plan checking
│       │   └── validation.js   # Input validation
│       │
│       ├── 📂 controllers/
│       │   ├── authController.js
│       │   ├── clientController.js
│       │   ├── invoiceController.js
│       │   ├── proposalController.js
│       │   └── subscriptionController.js
│       │
│       ├── 📂 routes/
│       │   ├── auth.js
│       │   ├── clients.js
│       │   ├── invoices.js
│       │   ├── proposals.js
│       │   └── subscriptions.js
│       │
│       └── 📂 services/
│           ├── stripeService.js    # Stripe integration
│           ├── openaiService.js    # OpenAI integration
│           └── pdfService.js       # PDF generation
│
└── 📂 frontend/                # React + Vite app
    ├── 📄 package.json         # Dependencies
    ├── 📄 .env.example         # Environment template
    ├── 📄 index.html           # HTML entry
    ├── 📄 vite.config.js       # Vite configuration
    ├── 📄 tailwind.config.js   # Tailwind CSS config
    ├── 📄 postcss.config.js    # PostCSS config
    │
    └── 📂 src/
        ├── 📄 main.jsx         # React entry point
        ├── 📄 App.jsx          # App component + routing
        ├── 📄 index.css        # Global styles
        │
        ├── 📂 components/
        │   ├── Navbar.jsx      # Navigation bar
        │   └── PrivateRoute.jsx # Route protection
        │
        ├── 📂 context/
        │   └── AuthContext.jsx # Authentication state
        │
        ├── 📂 services/
        │   └── api.js          # Axios API client
        │
        └── 📂 pages/
            ├── Login.jsx       # Login page
            ├── Register.jsx    # Registration page
            ├── Dashboard.jsx   # Dashboard
            ├── Clients.jsx     # Client list
            ├── Invoices.jsx    # Invoice list
            ├── InvoiceCreate.jsx # Create invoice
            ├── InvoiceView.jsx # View invoice
            ├── Proposals.jsx   # Proposal list
            ├── ProposalCreate.jsx # Generate proposal
            ├── ProposalView.jsx # View proposal
            └── Pricing.jsx     # Pricing page
```

---

## 📊 Database Schema

```
┌─────────────┐
│    users    │
├─────────────┤
│ id          │──┐
│ email       │  │
│ password    │  │
│ full_name   │  │
│ company_name│  │
└─────────────┘  │
                 │
       ┌─────────┴──────────┬──────────────┬───────────────┐
       │                    │              │               │
┌──────▼──────┐   ┌─────────▼───┐   ┌─────▼──────┐  ┌───▼─────────┐
│   clients   │   │  invoices   │   │ proposals  │  │subscriptions│
├─────────────┤   ├─────────────┤   ├────────────┤  ├─────────────┤
│ id          │◄──┤ client_id   │   │ client_id  │◄─┤ user_id     │
│ user_id     │   │ user_id     │   │ user_id    │  │ plan        │
│ name        │   │ invoice_no  │   │ title      │  │ status      │
│ email       │   │ status      │   │ content    │  │ stripe_id   │
│ company     │   │ total       │   └────────────┘  └─────────────┘
└─────────────┘   └─────────────┘
                        │
                        │
                  ┌─────▼──────────┐
                  │ invoice_items  │
                  ├────────────────┤
                  │ invoice_id     │
                  │ description    │
                  │ quantity       │
                  │ unit_price     │
                  │ amount         │
                  └────────────────┘
```

---

## 🔄 Application Flow

### User Registration
```
Frontend (Register) → POST /api/auth/register → Backend
                                                    ↓
                                                Create User
                                                    ↓
                                            Create Free Subscription
                                                    ↓
                                            Generate JWT Token
                                                    ↓
Frontend ← Return token + user data ← Backend
```

### Invoice Creation (Free User)
```
Frontend (Create) → POST /api/invoices → Auth Middleware
                                                ↓
                                        Check Subscription
                                                ↓
                                        Check Invoice Limit (3)
                                                ↓
                                        Calculate Totals
                                                ↓
                                        Save Invoice + Items
                                                ↓
                                        Increment Counter
                                                ↓
Frontend ← Return invoice data ← Backend
```

### Stripe Upgrade Flow
```
Frontend (Upgrade) → POST /api/subscriptions/checkout → Stripe
                                                            ↓
                                                    Create Session
                                                            ↓
Frontend → Redirect to Stripe Checkout ──────────────────→ Stripe
                                                            ↓
User completes payment ──────────────────────────────────→ Stripe
                                                            ↓
Stripe → POST /api/subscriptions/webhook → Backend
                                                ↓
                                        Update Subscription
                                                ↓
                                        Set plan = 'pro'
                                                ↓
                                        Reset invoice count
```

### AI Proposal Generation (Pro Only)
```
Frontend (Generate) → POST /api/proposals/generate → Auth Middleware
                                                            ↓
                                                    Check Subscription
                                                            ↓
                                                    Check Pro Status
                                                            ↓
                                                    Call OpenAI API
                                                            ↓
                                                    Save Proposal
                                                            ↓
Frontend ← Return proposal with AI content ← Backend
```

---

## 🔐 Security Features

1. **Authentication**
   - JWT tokens with expiration
   - Bcrypt password hashing (10 rounds)
   - Token validation on protected routes

2. **Authorization**
   - User-scoped data (can only see own records)
   - Subscription-based feature access
   - Role-based middleware

3. **API Security**
   - Helmet.js for security headers
   - CORS configuration
   - Rate limiting (100 req/15min)
   - Input validation (express-validator)
   - SQL injection prevention (parameterized queries)

4. **Payment Security**
   - Stripe webhook signature verification
   - Server-side payment processing only
   - No card data stored

---

## 🌐 API Endpoints Summary

### Public Routes
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user

### Protected Routes (JWT Required)
- GET `/api/auth/me` - Get current user
- GET `/api/clients` - List clients
- POST `/api/clients` - Create client
- GET `/api/invoices` - List invoices
- POST `/api/invoices` - Create invoice (checks limit)
- GET `/api/invoices/:id/pdf` - Download PDF
- POST `/api/subscriptions/checkout` - Create Stripe session
- POST `/api/subscriptions/portal` - Manage subscription

### Pro-Only Routes
- POST `/api/proposals/generate` - Generate AI proposal
- GET `/api/proposals` - List proposals

### Webhooks
- POST `/api/subscriptions/webhook` - Stripe webhook (verified)

---

## 💰 Revenue Model

### Free Plan
- **Price**: €0/month
- **Limit**: 3 invoices/month
- **Target**: Lead generation, user acquisition
- **Strategy**: Hook users, convert to Pro

### Pro Plan
- **Price**: €19/month
- **Features**: Unlimited invoices + AI proposals
- **Target**: Freelancers who invoice regularly
- **Strategy**: Value-based pricing (saves hours/month)

### Economics
- **Target**: 26 Pro subscribers = €494/month
- **CAC Target**: < €10 (organic + content marketing)
- **LTV Target**: > €200 (12+ month retention)
- **Gross Margin**: ~70% (after Stripe fees + hosting)

---

## 🚀 Deployment Architecture

### Production Setup (Recommended)

```
┌──────────────────────────────────────────────────────────┐
│                    Users / Browsers                       │
└───────────────────────┬──────────────────────────────────┘
                        │
            ┌───────────┴────────────┐
            │                        │
    ┌───────▼────────┐      ┌───────▼────────┐
    │   Vercel       │      │   Render       │
    │   (Frontend)   │      │   (Backend)    │
    │                │      │                │
    │  React + Vite  │      │  Express API   │
    └────────────────┘      └───────┬────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
            ┌───────▼────┐  ┌──────▼──────┐  ┌────▼─────┐
            │ PostgreSQL │  │   Stripe    │  │  OpenAI  │
            │  (Render)  │  │   (SaaS)    │  │  (SaaS)  │
            └────────────┘  └─────────────┘  └──────────┘
```

### Cost Breakdown (Monthly)
- Vercel: €0 (Free tier)
- Render Backend: €7 (Starter)
- Render Database: €7 (Starter)
- Stripe: 2.9% + €0.30 per transaction
- OpenAI: ~€5 (pay per use)
- **Total**: ~€20/month + transaction fees

---

## 📈 Growth Strategy

### Month 1: Launch
- Build MVP (3.5 hours)
- Deploy to production
- Create landing page
- Launch on Product Hunt
- Post on Twitter/LinkedIn
- Target: 50 signups, 5 Pro

### Month 2: Content
- Write 8 blog posts (SEO)
- Create invoice templates (lead magnet)
- YouTube tutorial videos
- Join freelancer communities
- Target: 150 signups, 20 Pro

### Month 3: Iterate
- Add email notifications
- Improve onboarding
- Referral program
- Cold outreach to freelancers
- Target: 300 signups, 50 Pro

### Month 4-6: Scale
- Add recurring invoices
- Build mobile app
- Launch affiliates program
- Paid ads (if profitable)
- Target: 1000+ signups, 200+ Pro

---

## 🎯 Success Metrics

### Product Metrics
- **Activation**: % who create first invoice
- **Engagement**: Invoices created per user
- **Retention**: % still active after 30 days
- **Conversion**: % upgrade to Pro
- **Churn**: % cancel per month

### Business Metrics
- **MRR**: Monthly Recurring Revenue
- **Growth Rate**: % MRR growth month-over-month
- **CAC**: Customer Acquisition Cost
- **LTV**: Lifetime Value per customer
- **Runway**: Months until profitable

### Technical Metrics
- **Uptime**: 99.9% target
- **API Latency**: < 200ms average
- **Error Rate**: < 1%
- **Page Load**: < 2 seconds

---

## 🛠️ Tech Stack Rationale

### Why Node.js + Express?
- Fast development
- JavaScript full-stack
- Great ecosystem
- Easy deployment

### Why PostgreSQL?
- Relational data (invoices, items)
- ACID compliance
- Free tier available
- Easy scaling

### Why React + Vite?
- Fast development
- Great DX
- Fast builds
- Easy to learn

### Why Stripe?
- Industry standard
- Easy integration
- Handles compliance
- Great documentation

### Why OpenAI?
- Best AI models
- Simple API
- Reasonable pricing
- Reliable

---

## 📞 Support & Community

- **Documentation**: All guides in repo
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@invoiceai.com (setup your own)
- **Twitter**: @YourHandle

---

**Built with ❤️ for freelancers who want to focus on their work, not paperwork.**

**Now go build and launch! 🚀**
