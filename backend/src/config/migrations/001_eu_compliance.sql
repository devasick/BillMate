-- Migration: Add EU/Germany Compliance Fields
-- Date: 2026-02-18
-- Description: Add i18n and invoice compliance fields for German/EU market

-- ============================================
-- 1. USERS TABLE - Add business & compliance
-- ============================================

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS language VARCHAR(5) DEFAULT 'en',
ADD COLUMN IF NOT EXISTS country VARCHAR(2) DEFAULT 'DE',
ADD COLUMN IF NOT EXISTS vat_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS tax_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS city VARCHAR(100),
ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20),
ADD COLUMN IF NOT EXISTS is_kleinunternehmer BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS bank_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS bank_iban VARCHAR(50),
ADD COLUMN IF NOT EXISTS bank_bic VARCHAR(20);

-- ============================================
-- 2. CLIENTS TABLE - Add EU compliance
-- ============================================

ALTER TABLE clients
ADD COLUMN IF NOT EXISTS country VARCHAR(2) DEFAULT 'DE',
ADD COLUMN IF NOT EXISTS vat_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS tax_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS city VARCHAR(100),
ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20);

-- ============================================
-- 3. INVOICES TABLE - Add German compliance
-- ============================================

ALTER TABLE invoices
ADD COLUMN IF NOT EXISTS invoice_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS service_date_start DATE,
ADD COLUMN IF NOT EXISTS service_date_end DATE,
ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'EUR',
ADD COLUMN IF NOT EXISTS net_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS vat_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS gross_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS vat_type VARCHAR(20) DEFAULT 'standard',
ADD COLUMN IF NOT EXISTS payment_terms TEXT,
ADD COLUMN IF NOT EXISTS language VARCHAR(5) DEFAULT 'de',
ADD COLUMN IF NOT EXISTS reverse_charge BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS kleinunternehmer_note BOOLEAN DEFAULT false;

-- ============================================
-- 4. INVOICE_ITEMS TABLE - Add VAT details
-- ============================================

ALTER TABLE invoice_items
ADD COLUMN IF NOT EXISTS vat_rate DECIMAL(5,2) DEFAULT 19.00,
ADD COLUMN IF NOT EXISTS net_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS vat_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS gross_amount DECIMAL(10,2) DEFAULT 0;

-- ============================================
-- 5. PROPOSALS TABLE - Add language
-- ============================================

ALTER TABLE proposals
ADD COLUMN IF NOT EXISTS language VARCHAR(5) DEFAULT 'de';

-- ============================================
-- 6. CREATE INVOICE SEQUENCE TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS invoice_sequences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  last_sequence INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, year)
);

CREATE INDEX IF NOT EXISTS idx_invoice_sequences_user_year ON invoice_sequences(user_id, year);

-- ============================================
-- 7. UPDATE EXISTING DATA (safe defaults)
-- ============================================

-- Set invoice_date from created_at
UPDATE invoices SET invoice_date = DATE(created_at) WHERE invoice_date IS NULL;

-- Set service dates to invoice date
UPDATE invoices SET service_date_start = invoice_date WHERE service_date_start IS NULL;
UPDATE invoices SET service_date_end = invoice_date WHERE service_date_end IS NULL;

-- Calculate net/vat/gross from existing total
UPDATE invoices 
SET 
  gross_amount = total,
  net_amount = ROUND(total / 1.19, 2),
  vat_amount = total - ROUND(total / 1.19, 2)
WHERE gross_amount = 0;

-- ============================================
-- 8. ADD CONSTRAINTS
-- ============================================

-- Ensure valid language codes
ALTER TABLE users ADD CONSTRAINT check_user_language CHECK (language IN ('en', 'de'));
ALTER TABLE invoices ADD CONSTRAINT check_invoice_language CHECK (language IN ('en', 'de'));
ALTER TABLE proposals ADD CONSTRAINT check_proposal_language CHECK (language IN ('en', 'de'));

-- Ensure valid VAT types
ALTER TABLE invoices ADD CONSTRAINT check_vat_type 
  CHECK (vat_type IN ('standard', 'reduced', 'kleinunternehmer', 'reverse_charge', 'exempt'));

-- ============================================
-- 9. CREATE INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_invoices_language ON invoices(language);
CREATE INDEX IF NOT EXISTS idx_invoices_vat_type ON invoices(vat_type);
CREATE INDEX IF NOT EXISTS idx_users_country ON users(country);
CREATE INDEX IF NOT EXISTS idx_clients_country ON clients(country);

-- ============================================
-- 10. COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON COLUMN users.is_kleinunternehmer IS 'German small business tax exemption (§19 UStG)';
COMMENT ON COLUMN invoices.reverse_charge IS 'EU reverse charge mechanism applies';
COMMENT ON COLUMN invoices.vat_type IS 'standard=19%, reduced=7%, kleinunternehmer=0%, reverse_charge=0%';
COMMENT ON COLUMN invoice_sequences.last_sequence IS 'Last used sequence number for this user/year';

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check new columns exist
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'users' AND column_name IN ('language', 'country', 'is_kleinunternehmer');

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'invoices' AND column_name IN ('vat_type', 'reverse_charge', 'language');

-- ============================================
-- ROLLBACK SCRIPT (if needed)
-- ============================================

-- DO NOT RUN unless you need to rollback
-- 
-- ALTER TABLE users DROP COLUMN IF EXISTS language;
-- ALTER TABLE users DROP COLUMN IF EXISTS country;
-- ALTER TABLE users DROP COLUMN IF EXISTS vat_number;
-- ALTER TABLE users DROP COLUMN IF EXISTS is_kleinunternehmer;
-- ... etc
-- DROP TABLE IF EXISTS invoice_sequences;
