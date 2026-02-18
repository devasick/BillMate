# 🚀 Quick Migration Guide - From MVP to Production

**Goal:** Get German/EU compliance running in 30 minutes

---

## Prerequisites

- ✅ Your current BillMate is running
- ✅ Database is initialized
- ✅ You have 30 minutes
- ✅ You've read [START_HERE.md](START_HERE.md)

---

## Step 1: Backup (2 mins)

```bash
# Backup database
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Backup code (optional but recommended)
tar -czf code_backup_$(date +%Y%m%d).tar.gz \
  --exclude='node_modules' \
  backend/ frontend/
```

---

## Step 2: Install Dependencies (3 mins)

```bash
# Backend
cd backend
npm install i18next i18next-fs-backend

# Frontend
cd ../frontend
npm install react-i18next i18next i18next-browser-languagedetector
```

---

## Step 3: Run Database Migration (2 mins)

```bash
cd ../backend
npm run migrate
```

**Expected output:**
```
🚀 Running database migrations...
📝 Running migration: 001_eu_compliance.sql
✅ Migration 001_eu_compliance.sql completed
🎉 All migrations completed successfully!
```

**Verify:**
```bash
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('language', 'is_kleinunternehmer');"
```

You should see: `language` and `is_kleinunternehmer`

---

## Step 4: Update Backend Services (5 mins)

```bash
cd backend/src

# Backup originals
cp controllers/invoiceController.js controllers/invoiceController.backup.js
cp services/pdfService.js services/pdfService.backup.js
cp services/openaiService.js services/openaiService.backup.js

# Use new versions
mv controllers/invoiceController.v2.js controllers/invoiceController.js
mv services/pdfService.v2.js services/pdfService.js
mv services/openaiService.v2.js services/openaiService.js
```

---

## Step 5: Update Models (10 mins)

### Update User Model

Edit `backend/src/models/User.js`:

Find the `findById` method and update the SELECT statement:

```javascript
// OLD:
SELECT id, name, email, company, created_at FROM users WHERE id = $1

// NEW:
SELECT 
  id, name, email, company, 
  language, country, vat_number, tax_id,
  address, city, postal_code,
  is_kleinunternehmer,
  bank_name, bank_iban, bank_bic,
  created_at 
FROM users 
WHERE id = $1
```

### Update Client Model

Edit `backend/src/models/Client.js`:

Find the `create` method and update:

```javascript
// Add to INSERT INTO:
city, postal_code, country, vat_number, tax_id

// Add to VALUES:
data.city || '', 
data.postal_code || '', 
data.country || 'DE',
data.vat_number || null,
data.tax_id || null
```

### Update Invoice Model

Edit `backend/src/models/Invoice.js`:

Find the `create` method and update:

```javascript
// Add to INSERT INTO:
invoice_number, invoice_date, 
service_date_start, service_date_end,
net_amount, vat_amount, gross_amount,
vat_type, reverse_charge, kleinunternehmer_note,
language, currency

// Add to VALUES:
data.invoice_number,
data.invoice_date,
data.service_date_start,
data.service_date_end,
data.net_amount,
data.vat_amount,
data.gross_amount,
data.vat_type || 'standard',
data.reverse_charge || false,
data.kleinunternehmer_note || false,
data.language || 'de',
data.currency || 'EUR'
```

### Add User Routes

Create `backend/src/routes/users.js`:

```javascript
import express from 'express';
import auth from '../middleware/auth.js';
import pool from '../config/database.js';

const router = express.Router();

router.put('/settings', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      company, language, country, vat_number, tax_id,
      address, city, postal_code, is_kleinunternehmer,
      bank_name, bank_iban, bank_bic
    } = req.body;

    const result = await pool.query(
      `UPDATE users 
       SET company = $1, language = $2, country = $3, vat_number = $4, 
           tax_id = $5, address = $6, city = $7, postal_code = $8,
           is_kleinunternehmer = $9, bank_name = $10, bank_iban = $11, bank_bic = $12
       WHERE id = $13
       RETURNING *`,
      [company, language, country, vat_number, tax_id, address, city, 
       postal_code, is_kleinunternehmer, bank_name, bank_iban, bank_bic, userId]
    );

    res.json({ 
      message: 'Settings updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
```

Edit `backend/src/app.js`, add:

```javascript
import usersRoutes from './routes/users.js';

// After other routes:
app.use('/api/users', usersRoutes);
```

---

## Step 6: Test Backend (3 mins)

```bash
cd backend
npm run dev
```

In another terminal, test:

```bash
# Health check
curl http://localhost:5000/api/health

# Should return: {"status":"ok"}
```

**Leave backend running**

---

## Step 7: Minimal Frontend Update (5 mins)

For now, just add basic i18n setup:

Create `frontend/src/i18n/config.js`:

```javascript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { "app": "BillMate" } },
    de: { translation: { "app": "BillMate" } }
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

export default i18n;
```

Update `frontend/src/main.jsx`:

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './i18n/config'; // Add this line

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Step 8: Test Full Stack (2 mins)

```bash
cd frontend
npm run dev
```

Visit http://localhost:5173

**Test:**
1. ✅ App loads
2. ✅ Login works
3. ✅ Create an invoice
4. ✅ Invoice shows in list

---

## ✅ Success Criteria

After 30 minutes, you should have:

- ✅ Database migrated (new columns exist)
- ✅ Backend using new VAT calculator
- ✅ Invoice controller handles VAT
- ✅ PDF service generates German invoices
- ✅ Models updated for new fields
- ✅ App runs without errors
- ✅ Can create invoices

---

## What's NOT Done Yet (Optional)

These can be added later:

- ⏳ Full frontend i18n (all pages translated)
- ⏳ Settings page UI
- ⏳ Language switcher component
- ⏳ Frontend forms with new fields (VAT numbers, etc.)

**See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for complete frontend setup**

---

## Quick Test: Create German Invoice

1. **Set yourself as Kleinunternehmer:**

```bash
psql $DATABASE_URL -c "UPDATE users SET is_kleinunternehmer = true WHERE id = 1;"
```

2. **Create invoice via API:**

```bash
curl -X POST http://localhost:5000/api/invoices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "client_id": 1,
    "items": [
      {"description": "Web Design", "quantity": 1, "unit_price": 1000}
    ]
  }'
```

3. **Check response:**

Should include:
```json
{
  "invoice": {
    "invoice_number": "2024-0001",
    "vat_type": "kleinunternehmer",
    "vat_amount": "0.00",
    "net_amount": "1000.00",
    "gross_amount": "1000.00"
  }
}
```

---

## Troubleshooting

### Migration fails
```bash
# Check if init-db was run first
npm run init-db

# Then try migration again
npm run migrate
```

### "Cannot find module" error
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Invoice creation fails
Check that models are updated:
```bash
# In models/Invoice.js, verify all new fields are in INSERT statement
```

---

## Next Steps

Now that core is working:

1. **Complete frontend i18n** - Follow [IMPLEMENTATION_GUIDE.md Phase 3](IMPLEMENTATION_GUIDE.md#phase-3-frontend-updates-2-hours)
2. **Add Settings page** - Use code from [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md#step-37-create-settings-page)
3. **Test all VAT scenarios** - See [CHECKLIST.md](CHECKLIST.md#integration-tests-api)
4. **Deploy** - Follow [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Full Implementation

For complete production-ready setup, allocate 4-6 hours and follow:

**[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)**

---

## Help

- Quick commands: [COMMANDS.md](COMMANDS.md)
- Full checklist: [CHECKLIST.md](CHECKLIST.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)

---

**You're now running with German/EU compliance! 🇩🇪🎉**
