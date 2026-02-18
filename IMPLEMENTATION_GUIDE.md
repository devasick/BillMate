# 🚀 German/EU Compliance Implementation Guide

## Overview
This guide walks you through implementing German invoice compliance and multi-language support for BillMate.

**Time Estimate:** 4-6 hours  
**Difficulty:** Intermediate  
**Priority:** HIGH (Required for legal compliance in Germany)

---

## 📋 Prerequisites

- [x] Database initialized (`npm run init-db` completed)
- [x] Backend running successfully
- [x] Frontend working
- [ ] Read this entire guide before starting

---

## 🎯 Phase 1: Database Migration (30 mins)

### Step 1.1: Install New Dependencies

```bash
cd backend
npm install i18next i18next-fs-backend
```

### Step 1.2: Run Migration

```bash
npm run migrate
```

**What This Does:**
- Adds `language`, `country`, `vat_number` to users/clients tables
- Adds `invoice_date`, `vat_type`, `reverse_charge` to invoices table
- Adds `vat_rate`, `net_amount`, `vat_amount` to invoice_items table
- Creates `invoice_sequences` table for sequential numbering
- Sets safe defaults for existing data

**Verify Migration:**
```bash
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('language', 'is_kleinunternehmer');"
```

You should see both columns listed.

---

## 🎯 Phase 2: Update Backend Services (1 hour)

### Step 2.1: Replace Invoice Controller

The new invoice controller includes:
- ✅ Automatic VAT calculation based on user/client location
- ✅ Sequential invoice numbering (2024-0001, 2024-0002, etc.)
- ✅ Kleinunternehmer (§19 UStG) support
- ✅ EU reverse charge mechanism
- ✅ Preview calculations before saving

**Backup and Replace:**
```bash
cd backend/src/controllers
cp invoiceController.js invoiceController.backup.js
cp invoiceController.v2.js invoiceController.js
```

### Step 2.2: Replace PDF Service

The new PDF service includes:
- ✅ German-compliant invoice layout
- ✅ Multi-language support (EN/DE)
- ✅ Proper VAT breakdown
- ✅ Legal notes (Kleinunternehmer, reverse charge)
- ✅ Professional formatting

**Backup and Replace:**
```bash
cd backend/src/services
cp pdfService.js pdfService.backup.js
cp pdfService.v2.js pdfService.js
```

### Step 2.3: Replace OpenAI Service

The new AI service includes:
- ✅ German and English prompts
- ✅ Professional proposal templates
- ✅ Language-aware generation

**Backup and Replace:**
```bash
cd backend/src/services
cp openaiService.js openaiService.backup.js
cp openaiService.v2.js openaiService.js
```

### Step 2.4: Update Invoice Model

You need to update the Invoice model to handle new fields. Edit `backend/src/models/Invoice.js`:

**Add to the create method** (around line 10):
```javascript
const result = await pool.query(
  `INSERT INTO invoices (
    user_id, client_id, invoice_number, invoice_date, 
    service_date_start, service_date_end, 
    items, net_amount, vat_amount, gross_amount, total, 
    status, payment_terms, vat_type, reverse_charge, 
    kleinunternehmer_note, language, currency
  ) 
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18) 
  RETURNING *`,
  [
    userId,
    data.client_id,
    data.invoice_number,
    data.invoice_date,
    data.service_date_start,
    data.service_date_end,
    JSON.stringify(data.items),
    data.net_amount,
    data.vat_amount,
    data.gross_amount,
    data.total,
    data.status || 'draft',
    data.payment_terms,
    data.vat_type || 'standard',
    data.reverse_charge || false,
    data.kleinunternehmer_note || false,
    data.language || 'de',
    data.currency || 'EUR'
  ]
);
```

### Step 2.5: Update User Model

Edit `backend/src/models/User.js` to include new fields in queries:

**Update findById method** (around line 20):
```javascript
const result = await pool.query(
  `SELECT 
    id, name, email, company, 
    language, country, vat_number, tax_id, 
    address, city, postal_code, 
    is_kleinunternehmer, 
    bank_name, bank_iban, bank_bic, 
    created_at 
  FROM users 
  WHERE id = $1`,
  [id]
);
```

### Step 2.6: Update Client Model

Edit `backend/src/models/Client.js`:

**Update create method** (around line 10):
```javascript
const result = await pool.query(
  `INSERT INTO clients (
    user_id, name, email, company, phone, address, 
    city, postal_code, country, vat_number, tax_id
  )
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
  RETURNING *`,
  [
    userId,
    data.name,
    data.email,
    data.company,
    data.phone,
    data.address,
    data.city || '',
    data.postal_code || '',
    data.country || 'DE',
    data.vat_number || null,
    data.tax_id || null
  ]
);
```

---

## 🎯 Phase 3: Frontend Updates (2 hours)

### Step 3.1: Install Frontend Dependencies

```bash
cd frontend
npm install react-i18next i18next i18next-browser-languagedetector
```

### Step 3.2: Create i18n Configuration

Create `frontend/src/i18n/config.js`:

```javascript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import de from './locales/de.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      de: { translation: de }
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'de'],
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

### Step 3.3: Create Translation Files

Create `frontend/src/i18n/locales/en.json`:

```json
{
  "nav": {
    "dashboard": "Dashboard",
    "clients": "Clients",
    "invoices": "Invoices",
    "proposals": "Proposals",
    "settings": "Settings",
    "logout": "Logout"
  },
  "invoice": {
    "title": "Invoice",
    "create": "Create Invoice",
    "invoiceNumber": "Invoice Number",
    "client": "Client",
    "date": "Invoice Date",
    "serviceDate": "Service Date",
    "addItem": "Add Item",
    "description": "Description",
    "quantity": "Quantity",
    "unitPrice": "Unit Price",
    "netAmount": "Net Amount",
    "vatAmount": "VAT",
    "total": "Total",
    "save": "Save Invoice",
    "status": {
      "draft": "Draft",
      "sent": "Sent",
      "paid": "Paid"
    }
  },
  "settings": {
    "title": "Settings",
    "businessInfo": "Business Information",
    "language": "Language",
    "isKleinunternehmer": "Small Business (§19 UStG)",
    "vatNumber": "VAT Number",
    "taxId": "Tax ID",
    "address": "Address",
    "city": "City",
    "postalCode": "Postal Code",
    "country": "Country",
    "bankDetails": "Bank Details",
    "save": "Save Settings"
  }
}
```

Create `frontend/src/i18n/locales/de.json`:

```json
{
  "nav": {
    "dashboard": "Dashboard",
    "clients": "Kunden",
    "invoices": "Rechnungen",
    "proposals": "Angebote",
    "settings": "Einstellungen",
    "logout": "Abmelden"
  },
  "invoice": {
    "title": "Rechnung",
    "create": "Rechnung erstellen",
    "invoiceNumber": "Rechnungsnummer",
    "client": "Kunde",
    "date": "Rechnungsdatum",
    "serviceDate": "Leistungsdatum",
    "addItem": "Position hinzufügen",
    "description": "Beschreibung",
    "quantity": "Menge",
    "unitPrice": "Einzelpreis",
    "netAmount": "Nettobetrag",
    "vatAmount": "MwSt.",
    "total": "Gesamt",
    "save": "Rechnung speichern",
    "status": {
      "draft": "Entwurf",
      "sent": "Versendet",
      "paid": "Bezahlt"
    }
  },
  "settings": {
    "title": "Einstellungen",
    "businessInfo": "Geschäftsinformationen",
    "language": "Sprache",
    "isKleinunternehmer": "Kleinunternehmer (§19 UStG)",
    "vatNumber": "USt-IdNr.",
    "taxId": "Steuernummer",
    "address": "Adresse",
    "city": "Stadt",
    "postalCode": "Postleitzahl",
    "country": "Land",
    "bankDetails": "Bankverbindung",
    "save": "Einstellungen speichern"
  }
}
```

### Step 3.4: Update main.jsx

Edit `frontend/src/main.jsx`:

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

### Step 3.5: Create Language Switcher Component

Create `frontend/src/components/LanguageSwitcher.jsx`:

```jsx
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'de' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
    >
      <Globe size={20} />
      <span className="font-medium">{i18n.language.toUpperCase()}</span>
    </button>
  );
};

export default LanguageSwitcher;
```

### Step 3.6: Add Language Switcher to Navbar

Edit `frontend/src/components/Navbar.jsx`:

```jsx
import LanguageSwitcher from './LanguageSwitcher';

// Inside the nav bar (before logout button):
<LanguageSwitcher />
```

### Step 3.7: Create Settings Page

Create `frontend/src/pages/Settings.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Save } from 'lucide-react';
import api from '../services/api';

const Settings = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [settings, setSettings] = useState({
    company: '',
    language: 'de',
    country: 'DE',
    vat_number: '',
    tax_id: '',
    address: '',
    city: '',
    postal_code: '',
    is_kleinunternehmer: false,
    bank_name: '',
    bank_iban: '',
    bank_bic: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setSettings(prev => ({ ...prev, ...data.user }));
    } catch (error) {
      console.error('Failed to load settings');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await api.put('/users/settings', settings);
      setMessage(t('settings.saved'));
      
      // Update app language
      if (settings.language) {
        i18n.changeLanguage(settings.language);
      }
    } catch (error) {
      setMessage('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">{t('settings.title')}</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Business Information */}
        <div>
          <h2 className="text-xl font-semibold mb-4">{t('settings.businessInfo')}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('settings.companyName')}
              </label>
              <input
                type="text"
                value={settings.company}
                onChange={(e) => setSettings({...settings, company: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('settings.language')}
              </label>
              <select
                value={settings.language}
                onChange={(e) => setSettings({...settings, language: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="de">Deutsch</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('settings.country')}
              </label>
              <input
                type="text"
                value={settings.country}
                onChange={(e) => setSettings({...settings, country: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
                maxLength="2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('settings.vatNumber')}
              </label>
              <input
                type="text"
                value={settings.vat_number}
                onChange={(e) => setSettings({...settings, vat_number: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('settings.taxId')}
              </label>
              <input
                type="text"
                value={settings.tax_id}
                onChange={(e) => setSettings({...settings, tax_id: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.is_kleinunternehmer}
                  onChange={(e) => setSettings({...settings, is_kleinunternehmer: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">{t('settings.isKleinunternehmer')}</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                No VAT will be charged on your invoices (§19 UStG)
              </p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div>
          <h3 className="text-lg font-medium mb-3">{t('settings.address')}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Street</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({...settings, address: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('settings.postalCode')}</label>
              <input
                type="text"
                value={settings.postal_code}
                onChange={(e) => setSettings({...settings, postal_code: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('settings.city')}</label>
              <input
                type="text"
                value={settings.city}
                onChange={(e) => setSettings({...settings, city: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div>
          <h3 className="text-lg font-medium mb-3">{t('settings.bankDetails')}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Bank Name</label>
              <input
                type="text"
                value={settings.bank_name}
                onChange={(e) => setSettings({...settings, bank_name: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">IBAN</label>
              <input
                type="text"
                value={settings.bank_iban}
                onChange={(e) => setSettings({...settings, bank_iban: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">BIC/SWIFT</label>
              <input
                type="text"
                value={settings.bank_bic}
                onChange={(e) => setSettings({...settings, bank_bic: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>

        {message && (
          <div className={`p-3 rounded-lg ${message.includes('Error') ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Save size={20} />
          {loading ? 'Saving...' : t('settings.save')}
        </button>
      </form>
    </div>
  );
};

export default Settings;
```

### Step 3.8: Add Settings Route

Edit `frontend/src/App.jsx`:

```jsx
import Settings from './pages/Settings';

// Add this route:
<Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
```

### Step 3.9: Create Backend Settings Endpoint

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

Add to `backend/src/app.js`:

```javascript
import usersRoutes from './routes/users.js';

app.use('/api/users', usersRoutes);
```

---

## 🎯 Phase 4: Testing (1 hour)

### Test Checklist

#### Database Migration
- [ ] Run `npm run migrate` without errors
- [ ] Verify new columns exist in tables
- [ ] Check that existing invoices have default values

#### Backend VAT Calculations
- [ ] Create invoice with German client (should have 19% VAT)
- [ ] Create invoice with EU client + VAT number (should have 0% VAT + reverse charge note)
- [ ] Create invoice as Kleinunternehmer (should have 0% VAT + legal note)
- [ ] Verify invoice number format (2024-0001, 2024-0002, etc.)

#### PDF Generation
- [ ] Generate PDF invoice in German
- [ ] Generate PDF invoice in English
- [ ] Verify legal notes appear correctly
- [ ] Check VAT breakdown is accurate

#### Frontend
- [ ] Language switcher works (EN ⟷ DE)
- [ ] Settings page loads and saves
- [ ] Translations display correctly
- [ ] Forms validate VAT numbers

---

## 🚨 Troubleshooting

### Migration Fails

**Error:** `relation "users" does not exist`  
**Solution:** Run `npm run init-db` first, then `npm run migrate`

**Error:** `column already exists`  
**Solution:** Safe to ignore - migration is idempotent

### PDF Generation Issues

**Error:** `Cannot read property 'vat_number'`  
**Solution:** Ensure user has completed settings page with all required fields

### VAT Calculation Wrong

**Problem:** Wrong VAT rate applied  
**Check:**
1. User's `is_kleinunternehmer` flag
2. Client's `vat_number` exists and valid
3. Both in EU countries

---

## 📊 Success Metrics

After implementation, you should have:

- ✅ Sequential invoice numbering per user/year
- ✅ Automatic VAT calculation based on EU rules
- ✅ Kleinunternehmer support (§19 UStG)
- ✅ Reverse charge for EU B2B
- ✅ German-compliant PDFs
- ✅ Multi-language UI (EN/DE)
- ✅ Settings page for business info

---

## 🎉 Next Steps

1. **Test thoroughly** with real data
2. **Deploy to staging** environment
3. **Get legal review** of invoice templates (recommended in Germany!)
4. **Add email templates** (multilingual)
5. **Implement PDF email sending**
6. **Add more languages** (FR, ES, IT)

---

## 📚 Resources

- [German VAT Law (UStG)](https://www.gesetze-im-internet.de/ustg_1980/)
- [§19 UStG Kleinunternehmer](https://www.gesetze-im-internet.de/ustg_1980/__19.html)
- [EU Reverse Charge](https://ec.europa.eu/taxation_customs/business/vat/reverse-charge-procedure_en)
- [German Invoice Requirements](https://www.gesetze-im-internet.de/ustg_1980/__14.html)

---

**Need Help?**  
Check existing examples in `/backend/src/utils/vatCalculator.js` for VAT logic details.
