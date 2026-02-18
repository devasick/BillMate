# ✅ Implementation Checklist - German/EU Compliance

Use this checklist to track your progress implementing the German/EU compliance features.

---

## 📦 Phase 1: Dependencies & Setup

### Backend Dependencies
- [ ] Install i18next: `cd backend && npm install i18next i18next-fs-backend`
- [ ] Verify package.json has new dependencies
- [ ] Verify "migrate" script exists in package.json

### Frontend Dependencies  
- [ ] Install react-i18next: `cd frontend && npm install react-i18next i18next i18next-browser-languagedetector`
- [ ] Verify package.json has new dependencies

---

## 🗄️ Phase 2: Database Migration

### Run Migration
- [ ] Backup existing database: `pg_dump $DATABASE_URL > backup_before_migration.sql`
- [ ] Run migration: `cd backend && npm run migrate`
- [ ] Verify no errors in migration output
- [ ] Check migration created new columns

### Verify Migration Success
Run these commands to verify:

```bash
# Check users table has new columns
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('language', 'is_kleinunternehmer', 'vat_number');"
```

- [ ] `language` column exists
- [ ] `is_kleinunternehmer` column exists  
- [ ] `vat_number` column exists
- [ ] `country` column exists
- [ ] `address`, `city`, `postal_code` columns exist
- [ ] `bank_name`, `bank_iban`, `bank_bic` columns exist

```bash
# Check invoices table has new columns
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'invoices' AND column_name IN ('vat_type', 'net_amount', 'language');"
```

- [ ] `invoice_date` column exists
- [ ] `service_date_start`, `service_date_end` columns exist
- [ ] `net_amount`, `vat_amount`, `gross_amount` columns exist
- [ ] `vat_type` column exists
- [ ] `reverse_charge` column exists
- [ ] `kleinunternehmer_note` column exists
- [ ] `language` column exists
- [ ] `currency` column exists

```bash
# Check invoice_sequences table exists
psql $DATABASE_URL -c "\d invoice_sequences"
```

- [ ] `invoice_sequences` table exists
- [ ] Has columns: `id`, `user_id`, `year`, `last_sequence`

---

## 🔧 Phase 3: Backend Code Updates

### Controllers

#### Invoice Controller
- [ ] Backup original: `cp backend/src/controllers/invoiceController.js backend/src/controllers/invoiceController.backup.js`
- [ ] Copy new version: `cp backend/src/controllers/invoiceController.v2.js backend/src/controllers/invoiceController.js`
- [ ] Verify file uses import/export (ES modules)
- [ ] Verify imports vatCalculator
- [ ] Test: Try creating an invoice via API

### Services

#### PDF Service
- [ ] Backup original: `cp backend/src/services/pdfService.js backend/src/services/pdfService.backup.js`
- [ ] Copy new version: `cp backend/src/services/pdfService.v2.js backend/src/services/pdfService.js`
- [ ] Verify German layout functions exist
- [ ] Test: Generate a PDF and verify layout

#### OpenAI Service
- [ ] Backup original: `cp backend/src/services/openaiService.js backend/src/services/openaiService.backup.js`
- [ ] Copy new version: `cp backend/src/services/openaiService.v2.js backend/src/services/openaiService.js`
- [ ] Verify multi-language prompts (EN/DE)
- [ ] Test: Generate proposal in German

### Models

#### User Model (Manual Update Required)
Edit `backend/src/models/User.js`:

- [ ] Update `findById` to include new columns:
  ```javascript
  language, country, vat_number, tax_id, 
  address, city, postal_code, 
  is_kleinunternehmer, 
  bank_name, bank_iban, bank_bic
  ```
- [ ] Update `create` method if it exists
- [ ] Test: Login and verify user object has new fields

#### Client Model (Manual Update Required)
Edit `backend/src/models/Client.js`:

- [ ] Update `create` to include: `city, postal_code, country, vat_number, tax_id`
- [ ] Update `update` to include new fields
- [ ] Update `findById` to return new fields
- [ ] Test: Create client with VAT number

#### Invoice Model (Manual Update Required)
Edit `backend/src/models/Invoice.js`:

- [ ] Update `create` method with all new invoice fields
  ```javascript
  invoice_number, invoice_date, service_date_start, service_date_end,
  net_amount, vat_amount, gross_amount, vat_type, reverse_charge,
  kleinunternehmer_note, language, currency
  ```
- [ ] Ensure items are stored as JSONB
- [ ] Update `findById` to return new fields
- [ ] Test: Create invoice and verify all fields saved

### Routes

#### User Routes (New File)
- [ ] Create `backend/src/routes/users.js` with settings endpoint
- [ ] Add PUT `/api/users/settings` route
- [ ] Import and use in `backend/src/app.js`: `app.use('/api/users', usersRoutes)`
- [ ] Test: Update user settings via API

### i18n Setup
- [ ] Verify `backend/src/i18n/config.js` exists
- [ ] Verify `backend/src/i18n/locales/en/common.json` exists
- [ ] Verify `backend/src/i18n/locales/de/common.json` exists
- [ ] Optional: Import i18n in app.js if needed for backend translations

---

## 🎨 Phase 4: Frontend Updates

### i18n Configuration
- [ ] Create `frontend/src/i18n/config.js`
- [ ] Create `frontend/src/i18n/locales/en.json` with English translations
- [ ] Create `frontend/src/i18n/locales/de.json` with German translations
- [ ] Update `frontend/src/main.jsx` to import i18n config
- [ ] Test: Change browser language, verify app detects it

### Components

#### Language Switcher
- [ ] Create `frontend/src/components/LanguageSwitcher.jsx`
- [ ] Import in `frontend/src/components/Navbar.jsx`
- [ ] Add to navbar (before logout button)
- [ ] Test: Click switcher, verify language changes

### Pages

#### Settings Page
- [ ] Create `frontend/src/pages/Settings.jsx`
- [ ] Add all form fields:
  - [ ] Company name
  - [ ] Language selector
  - [ ] Country
  - [ ] VAT number
  - [ ] Tax ID
  - [ ] Address, city, postal code
  - [ ] Kleinunternehmer checkbox
  - [ ] Bank details (name, IBAN, BIC)
- [ ] Add route in `frontend/src/App.jsx`: `/settings`
- [ ] Add link to navbar
- [ ] Test: Fill form, save, reload page, verify data persists

#### Updated Pages (Add i18n)
For each page, replace hardcoded text with `t('key')`:

- [ ] `Login.jsx` - Use `useTranslation()` hook
- [ ] `Register.jsx` - Translate form labels
- [ ] `Dashboard.jsx` - Translate stats, headings
- [ ] `Clients.jsx` - Translate table headers, buttons
- [ ] `CreateInvoice.jsx` - Translate form labels
- [ ] `ViewInvoice.jsx` - Translate invoice details
- [ ] `Invoices.jsx` - Translate list view
- [ ] `Proposals.jsx` - Translate page
- [ ] `CreateProposal.jsx` - Translate form
- [ ] `ViewProposal.jsx` - Translate view
- [ ] `Navbar.jsx` - Translate navigation items

---

## 🧪 Phase 5: Testing

### Unit Tests (VAT Calculator)

Create `backend/src/utils/vatCalculator.test.js`:

- [ ] Test Kleinunternehmer (should return 0% VAT)
- [ ] Test EU reverse charge (different countries, both have VAT IDs)
- [ ] Test German domestic (19% VAT)
- [ ] Test export (non-EU country, 0% VAT)
- [ ] Test invoice number generation (sequential)
- [ ] Test calculations (net, VAT, gross amounts)

### Integration Tests (API)

#### Invoice Creation Tests
- [ ] **Test 1:** Create invoice as Kleinunternehmer
  - User: `is_kleinunternehmer = true`
  - Client: German, no VAT number
  - Expected: `vat_type = 'kleinunternehmer'`, `vat_amount = 0`
  
- [ ] **Test 2:** Create invoice with German client (regular)
  - User: German, `is_kleinunternehmer = false`
  - Client: German, no VAT number
  - Expected: `vat_type = 'standard'`, `vat_rate = 19%`

- [ ] **Test 3:** Create invoice with EU client (reverse charge)
  - User: German with VAT number
  - Client: French with VAT number
  - Expected: `vat_type = 'reverse_charge'`, `reverse_charge = true`, `vat_amount = 0`

- [ ] **Test 4:** Create invoice with non-EU client (export)
  - User: German
  - Client: USA (`country = 'US'`)
  - Expected: `vat_type = 'export'`, `vat_amount = 0`

- [ ] **Test 5:** Invoice numbering
  - Create 3 invoices
  - Expected: `2024-0001`, `2024-0002`, `2024-0003`

#### PDF Generation Tests
- [ ] Generate PDF in German language
  - Verify: "Rechnung" title (not "Invoice")
  - Verify: "Rechnungsnummer" label
  - Verify: Date format (DD.MM.YYYY)
  - Verify: Currency format (1.234,56 €)

- [ ] Generate PDF in English language
  - Verify: "Invoice" title
  - Verify: "Invoice Number" label
  - Verify: Date format (MM/DD/YYYY)
  - Verify: Currency format (€1,234.56)

- [ ] Generate PDF with Kleinunternehmer note
  - Verify legal text appears: "Gemäß § 19 UStG..."

- [ ] Generate PDF with reverse charge note
  - Verify legal text appears: "Steuerschuldnerschaft..."

#### Settings Tests
- [ ] Load settings page, verify user data loads
- [ ] Update company name, save, reload, verify persisted
- [ ] Update language to German, verify UI changes
- [ ] Toggle Kleinunternehmer, verify checkbox state
- [ ] Add bank details, verify saved correctly

### Frontend Tests

#### Language Switching
- [ ] Click language switcher, verify toggle EN ⟷ DE
- [ ] Verify all visible text changes language
- [ ] Verify language persists on page reload
- [ ] Create invoice in German, verify PDF in German
- [ ] Switch to English, create invoice, verify PDF in English

#### Forms
- [ ] Create client with VAT number, verify format validation
- [ ] Create client in France, verify country saved
- [ ] Create invoice, verify preview shows correct VAT
- [ ] Edit invoice, verify recalculation works
- [ ] Delete invoice, verify it's removed

---

## 🚀 Phase 6: Deployment Preparation

### Environment Variables
- [ ] Update `.env` with all required variables:
  ```
  DATABASE_URL=
  JWT_SECRET=
  STRIPE_SECRET_KEY=
  STRIPE_WEBHOOK_SECRET=
  OPENAI_API_KEY=
  PORT=5000
  NODE_ENV=production
  ```

### Database Backup
- [ ] Full backup before deploying: `pg_dump $DATABASE_URL > production_backup.sql`
- [ ] Store backup securely (encrypted, off-site)

### Code Review
- [ ] All `.v2` files copied to main files
- [ ] No console.log() in production code
- [ ] All TODO comments addressed
- [ ] No hardcoded secrets or API keys
- [ ] Error handling complete

### Documentation
- [ ] README.md updated with new features
- [ ] API.md updated with new endpoints
- [ ] DEPLOYMENT.md reviewed and accurate

---

## 🌍 Phase 7: Production Deployment

### Staging Environment (Recommended)
- [ ] Deploy to staging first
- [ ] Run all tests on staging
- [ ] Verify with test data
- [ ] Get approval before production

### Production Deployment

#### Backend
- [ ] Push to Git: `git push origin main`
- [ ] Verify auto-deploy on Render/Heroku
- [ ] Check logs for errors
- [ ] Run migrations: `npm run migrate` (via dashboard or SSH)
- [ ] Health check: `curl https://your-api.com/api/health`

#### Frontend
- [ ] Build: `cd frontend && npm run build`
- [ ] Deploy to Vercel: `vercel --prod`
- [ ] Verify build successful
- [ ] Test on production URL

#### Database
- [ ] Verify migration ran successfully on production DB
- [ ] Check new columns exist
- [ ] Verify existing data has default values

---

## ✅ Phase 8: Post-Deployment Validation

### Smoke Tests
- [ ] Visit production URL, verify app loads
- [ ] Register new account
- [ ] Login successfully
- [ ] Create a client
- [ ] Create an invoice
- [ ] Download PDF
- [ ] Generate AI proposal
- [ ] Switch languages
- [ ] Update settings
- [ ] Logout

### Monitor
- [ ] Check error logs (first 24 hours critical)
- [ ] Monitor database queries for performance
- [ ] Verify Stripe webhooks still working
- [ ] Check email notifications (if implemented)

### User Testing
- [ ] Test with real German invoice requirements
- [ ] Verify Kleinunternehmer invoices legally compliant
- [ ] Test EU reverse charge scenario
- [ ] Verify bank details appear on PDFs
- [ ] Get feedback from German user if possible

---

## 📊 Phase 9: Optional Enhancements

### Legal Compliance
- [ ] Get legal review of invoice templates (HIGHLY RECOMMENDED)
- [ ] Verify GoBD compliance (German digital accounting standards)
- [ ] Add terms of service
- [ ] Add privacy policy (GDPR)

### Features
- [ ] Email invoices (multilingual templates)
- [ ] VIES API integration (real-time VAT number validation)
- [ ] Recurring invoices
- [ ] Invoice reminders
- [ ] Multi-currency support
- [ ] Time tracking
- [ ] Expense tracking

### Additional Languages
- [ ] Add French translations
- [ ] Add Spanish translations
- [ ] Add Italian translations

---

## 🐛 Known Issues & Workarounds

### Issue: Migration fails with "column already exists"
**Workaround:** Safe to ignore - migration is idempotent. Check column exists manually.

### Issue: Invoice numbering gaps
**Expected behavior:** German law allows gaps in invoice numbering. Not a bug.

### Issue: VAT calculation wrong for specific country
**Check:**
1. Is country in EU_COUNTRIES array?
2. Does client have valid VAT number?
3. Is user's `is_kleinunternehmer` flag correct?

### Issue: PDF not generating
**Check:**
1. User has completed settings (address, company name, etc.)
2. PDFKit dependency installed
3. File permissions on server

---

## 📞 Help & Resources

**Documentation:**
- [Implementation Guide](IMPLEMENTATION_GUIDE.md) - Detailed step-by-step
- [Commands Reference](COMMANDS.md) - All commands in one place
- [Architecture](ARCHITECTURE.md) - System design overview

**Code Reference:**
- VAT Logic: [`backend/src/utils/vatCalculator.js`](backend/src/utils/vatCalculator.js)
- PDF Generation: [`backend/src/services/pdfService.v2.js`](backend/src/services/pdfService.v2.js)
- Invoice API: [`backend/src/controllers/invoiceController.v2.js`](backend/src/controllers/invoiceController.v2.js)

**External Resources:**
- [German VAT Law (UStG)](https://www.gesetze-im-internet.de/ustg_1980/)
- [§19 UStG Kleinunternehmer](https://www.gesetze-im-internet.de/ustg_1980/__19.html)
- [EU Reverse Charge](https://ec.europa.eu/taxation_customs/business/vat/reverse-charge-procedure_en)
- [German Invoice Requirements](https://www.gesetze-im-internet.de/ustg_1980/__14.html)

---

## 🎉 Completion Criteria

You're done when:

- ✅ All checkboxes above are checked
- ✅ All 5 test scenarios pass
- ✅ PDFs generate correctly in both languages
- ✅ VAT calculations are accurate
- ✅ Invoice numbering is sequential
- ✅ Language switching works
- ✅ Settings page saves correctly
- ✅ Deployed to production successfully
- ✅ No critical errors in logs
- ✅ Tested with real data

---

**Current Phase:** Setup  
**Started:** _____________  
**Completed:** _____________  
**Notes:**

---

**Good luck! 🚀**
