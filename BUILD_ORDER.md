# 🔨 BUILD ORDER - Step by Step

Follow this exact order to build the application from scratch.

## Phase 1: Project Setup (5 minutes)

1. **Create project structure**
   ```bash
   mkdir BillMate
   cd BillMate
   mkdir backend frontend
   ```

2. **Initialize Git**
   ```bash
   git init
   # Copy .gitignore from project
   ```

3. **Setup Backend**
   ```bash
   cd backend
   npm init -y
   # Copy package.json from project
   npm install
   ```

4. **Setup Frontend**
   ```bash
   cd ../frontend
   npm init -y
   # Copy package.json from project
   npm install
   ```

---

## Phase 2: Database Setup (10 minutes)

1. **Install PostgreSQL** (if not installed)
   ```bash
   # macOS
   brew install postgresql
   brew services start postgresql
   
   # Ubuntu
   sudo apt-get install postgresql
   ```

2. **Create database**
   ```bash
   createdb invoiceai
   ```

3. **Setup environment**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database URL
   ```

4. **Create database schema**
   ```bash
   # backend/src/config/database.js - Connection pool
   # backend/src/config/initDb.js - Schema creation script
   ```

5. **Initialize database**
   ```bash
   npm run init-db
   ```

---

## Phase 3: Backend Core (30 minutes)

### 3.1 Models (10 min)
Build in this order:
1. `src/models/User.js` - User authentication
2. `src/models/Subscription.js` - Subscription tracking
3. `src/models/Client.js` - Client management
4. `src/models/Invoice.js` - Invoice creation
5. `src/models/Proposal.js` - Proposal storage

### 3.2 Middleware (5 min)
1. `src/middleware/auth.js` - JWT verification
2. `src/middleware/subscription.js` - Plan checks
3. `src/middleware/validation.js` - Input validation

### 3.3 Controllers (10 min)
1. `src/controllers/authController.js` - Auth logic
2. `src/controllers/clientController.js` - Client CRUD
3. `src/controllers/invoiceController.js` - Invoice CRUD
4. `src/controllers/proposalController.js` - Proposal generation
5. `src/controllers/subscriptionController.js` - Stripe handling

### 3.4 Routes (5 min)
1. `src/routes/auth.js`
2. `src/routes/clients.js`
3. `src/routes/invoices.js`
4. `src/routes/proposals.js`
5. `src/routes/subscriptions.js`

---

## Phase 4: External Services (20 minutes)

### 4.1 Stripe Integration (10 min)
1. Create Stripe account
2. Get API keys
3. Create product & price
4. Implement `src/services/stripeService.js`
5. Setup webhook endpoint

### 4.2 OpenAI Integration (5 min)
1. Get OpenAI API key
2. Implement `src/services/openaiService.js`
3. Test proposal generation

### 4.3 PDF Generation (5 min)
1. Implement `src/services/pdfService.js`
2. Test invoice PDF creation

---

## Phase 5: Backend Server (5 minutes)

1. **Create Express app**
   ```bash
   # src/app.js - Express setup with middleware
   # src/server.js - Server startup
   ```

2. **Test backend**
   ```bash
   npm run dev
   # Should see: "Server running on port 5000"
   ```

3. **Test health check**
   ```bash
   curl http://localhost:5000/health
   # Should return: {"status":"ok"}
   ```

---

## Phase 6: Frontend Foundation (30 minutes)

### 6.1 Setup (5 min)
1. Configure Vite - `vite.config.js`
2. Configure Tailwind - `tailwind.config.js`
3. Setup PostCSS - `postcss.config.js`
4. Create index.html
5. Add base CSS - `src/index.css`

### 6.2 Core Files (10 min)
1. `src/services/api.js` - Axios instance
2. `src/context/AuthContext.jsx` - Auth state
3. `src/components/PrivateRoute.jsx` - Route protection
4. `src/components/Navbar.jsx` - Navigation
5. `src/App.jsx` - Router setup
6. `src/main.jsx` - React entry

### 6.3 Auth Pages (5 min)
1. `src/pages/Login.jsx`
2. `src/pages/Register.jsx`

### 6.4 Main Pages (10 min)
1. `src/pages/Dashboard.jsx` - Overview
2. `src/pages/Clients.jsx` - Client list
3. `src/pages/Invoices.jsx` - Invoice list
4. `src/pages/Pricing.jsx` - Plans

---

## Phase 7: Frontend Features (40 minutes)

### 7.1 Invoice Management (20 min)
1. `src/pages/InvoiceCreate.jsx` - Create form
2. `src/pages/InvoiceView.jsx` - View & download

### 7.2 Proposal System (15 min)
1. `src/pages/Proposals.jsx` - List
2. `src/pages/ProposalCreate.jsx` - Generate
3. `src/pages/ProposalView.jsx` - View & edit

### 7.3 Testing (5 min)
```bash
cd frontend
npm run dev
# Open http://localhost:5173
```

---

## Phase 8: Integration Testing (30 minutes)

### 8.1 Authentication (5 min)
- [ ] Register new account
- [ ] Login with credentials
- [ ] Token stored in localStorage
- [ ] Protected routes work

### 8.2 Client Management (5 min)
- [ ] Create client
- [ ] View clients list
- [ ] Edit client
- [ ] Delete client

### 8.3 Invoice Flow (10 min)
- [ ] Create invoice (as free user)
- [ ] View invoice
- [ ] Download PDF
- [ ] Check PDF content
- [ ] Try creating 4th invoice (should block)

### 8.4 Stripe Payment (5 min)
- [ ] Go to pricing page
- [ ] Click upgrade
- [ ] Complete checkout (test card)
- [ ] Verify Pro status
- [ ] Check webhook received

### 8.5 AI Proposals (5 min)
- [ ] Create proposal (Pro only)
- [ ] Check AI generation
- [ ] Edit content
- [ ] Save changes

---

## Phase 9: Deployment Prep (20 minutes)

### 9.1 Environment Check
- [ ] All .env variables set
- [ ] Database connection works
- [ ] Stripe keys valid
- [ ] OpenAI key valid
- [ ] Webhook configured

### 9.2 Production Build
```bash
# Backend
cd backend
npm install --production

# Frontend
cd frontend
npm run build
# Check dist/ folder created
```

### 9.3 Documentation
- [ ] README.md complete
- [ ] QUICKSTART.md clear
- [ ] DEPLOYMENT.md detailed
- [ ] API.md accurate

---

## Phase 10: Deployment (30 minutes)

Follow DEPLOYMENT.md for your chosen platform.

### Quick Deploy (Render + Vercel)
1. **Database**: Render PostgreSQL (5 min)
2. **Backend**: Render Web Service (10 min)
3. **Frontend**: Vercel (5 min)
4. **Stripe Webhook**: Update URL (5 min)
5. **Testing**: Full flow test (5 min)

---

## Total Time Estimate

- **Phase 1-5** (Backend): ~70 minutes
- **Phase 6-7** (Frontend): ~70 minutes
- **Phase 8** (Testing): ~30 minutes
- **Phase 9-10** (Deployment): ~50 minutes

**Total: ~3.5 hours** for complete build and deployment

---

## Troubleshooting Common Issues

### Database Connection Failed
```bash
# Check PostgreSQL running
pg_isready
# Fix: brew services restart postgresql
```

### Port Already in Use
```bash
# Find process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Node Modules Issues
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Stripe Webhook Not Working
```bash
# Use Stripe CLI for local testing
stripe listen --forward-to localhost:5000/api/subscriptions/webhook
```

---

## Next Steps After Build

1. **Customize branding** (logo, colors, copy)
2. **Add analytics** (Google Analytics, Mixpanel)
3. **Setup monitoring** (Sentry for errors)
4. **Create landing page** (separate marketing site)
5. **Launch strategy** (Product Hunt, social media)

---

## Maintenance Tasks

### Daily
- Monitor error logs
- Check Stripe dashboard

### Weekly
- Review user feedback
- Update dependencies: `npm audit fix`

### Monthly
- Database backup
- Performance review
- Feature planning

---

## Success Metrics

Track these to reach €500/month:

- **User signups**: Target 100+ in first month
- **Activation rate**: 50% create first invoice
- **Conversion rate**: 10% upgrade to Pro
- **Churn rate**: Keep below 5%
- **Revenue**: 26 Pro subs = €494/month

---

## Done! 🎉

You now have a fully functional SaaS ready to generate revenue.

**Quick Launch Checklist:**
- [ ] Build complete
- [ ] Tests passing
- [ ] Deployed to production
- [ ] Payment flow working
- [ ] First user account created
- [ ] Landing page live
- [ ] Launch tweet drafted

**Go make money!** 💰
