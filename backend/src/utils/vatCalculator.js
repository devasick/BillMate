/**
 * VAT Calculation Utility for German/EU Invoices
 * Handles: Standard VAT, Reduced VAT, Kleinunternehmer (§19 UStG), Reverse Charge
 */

// German VAT rates (as of 2024)
export const VAT_RATES = {
  STANDARD: 19.00,    // Standard rate (most services/goods)
  REDUCED: 7.00,      // Reduced rate (books, food, etc.)
  ZERO: 0.00,         // Kleinunternehmer or reverse charge
};

// EU country codes for reverse charge
export const EU_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
];

/**
 * Determines VAT type based on business and client details
 */
export const determineVatType = (user, client) => {
  // Case 1: Kleinunternehmer (§19 UStG) - no VAT
  if (user.is_kleinunternehmer) {
    return { type: 'kleinunternehmer', rate: 0 };
  }
  
  // Case 2: Reverse charge (EU B2B with valid VAT IDs)
  if (shouldApplyReverseCharge(user, client)) {
    return { type: 'reverse_charge', rate: 0 };
  }
  
  // Case 3: Export outside EU (optional, can be 0% with proof)
  if (!EU_COUNTRIES.includes(client.country)) {
    return { type: 'export', rate: 0 };
  }
  
  // Case 4: Standard German VAT
  return { type: 'standard', rate: VAT_RATES.STANDARD };
};

/**
 * Check if reverse charge mechanism applies
 * Requirements:
 * 1. Both parties must be in EU
 * 2. Different countries
 * 3. Client must have valid VAT ID
 */
export const shouldApplyReverseCharge = (user, client) => {
  // Both must be in EU
  if (!EU_COUNTRIES.includes(user.country) || !EU_COUNTRIES.includes(client.country)) {
    return false;
  }
  
  // Must be different countries
  if (user.country === client.country) {
    return false;
  }
  
  // Client must have VAT number (B2B)
  if (!client.vat_number || client.vat_number.trim() === '') {
    return false;
  }
  
  return true;
};

/**
 * Calculate invoice totals with VAT
 */
export const calculateInvoiceTotals = (items, vatType) => {
  const { type, rate } = vatType;
  
  let netTotal = 0;
  let vatTotal = 0;
  
  const itemsWithVat = items.map(item => {
    const quantity = parseFloat(item.quantity) || 0;
    const unitPrice = parseFloat(item.unit_price) || 0;
    
    const netAmount = quantity * unitPrice;
    const vatAmount = type === 'kleinunternehmer' || type === 'reverse_charge' 
      ? 0 
      : netAmount * (rate / 100);
    const grossAmount = netAmount + vatAmount;
    
    netTotal += netAmount;
    vatTotal += vatAmount;
    
    return {
      ...item,
      vat_rate: rate,
      net_amount: round(netAmount),
      vat_amount: round(vatAmount),
      gross_amount: round(grossAmount),
    };
  });
  
  return {
    items: itemsWithVat,
    net_amount: round(netTotal),
    vat_amount: round(vatTotal),
    gross_amount: round(netTotal + vatTotal),
    vat_type: type,
    reverse_charge: type === 'reverse_charge',
    kleinunternehmer_note: type === 'kleinunternehmer',
  };
};

/**
 * Generate invoice number (format: YYYY-NNNN)
 * Example: 2024-0001, 2024-0002, etc.
 */
export const generateInvoiceNumber = async (pool, userId) => {
  const client = await pool.connect();
  
  try {
    const currentYear = new Date().getFullYear();
    
    // Get or create sequence for this year
    const result = await client.query(
      `INSERT INTO invoice_sequences (user_id, year, last_sequence)
       VALUES ($1, $2, 1)
       ON CONFLICT (user_id, year)
       DO UPDATE SET last_sequence = invoice_sequences.last_sequence + 1
       RETURNING last_sequence`,
      [userId, currentYear]
    );
    
    const sequence = result.rows[0].last_sequence;
    return `${currentYear}-${String(sequence).padStart(4, '0')}`;
    
  } finally {
    client.release();
  }
};

/**
 * Get legal note text for invoice type
 */
export const getLegalNote = (vatType, language = 'de') => {
  const notes = {
    kleinunternehmer: {
      de: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.',
      en: 'No VAT charged according to § 19 UStG (small business regulation).'
    },
    reverse_charge: {
      de: 'Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG.',
      en: 'Reverse charge procedure applies according to § 13b UStG.'
    },
    export: {
      de: 'Steuerfreie Ausfuhrlieferung.',
      en: 'Tax-free export delivery.'
    }
  };
  
  return notes[vatType]?.[language] || '';
};

/**
 * Validate VAT ID format (basic check)
 */
export const validateVatId = (vatId, country) => {
  if (!vatId) return false;
  
  const patterns = {
    DE: /^DE\d{9}$/,          // Germany: DE123456789
    AT: /^ATU\d{8}$/,         // Austria: ATU12345678
    FR: /^FR[A-Z0-9]{2}\d{9}$/, // France: FRXX123456789
    NL: /^NL\d{9}B\d{2}$/,    // Netherlands: NL123456789B01
    // Add more as needed
  };
  
  const pattern = patterns[country];
  return pattern ? pattern.test(vatId) : true; // If no pattern, assume valid
};

/**
 * Round to 2 decimal places
 */
const round = (num) => Math.round(num * 100) / 100;

/**
 * Format currency for display
 */
export const formatCurrency = (amount, currency = 'EUR', language = 'de') => {
  return new Intl.NumberFormat(language === 'de' ? 'de-DE' : 'en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export default {
  VAT_RATES,
  EU_COUNTRIES,
  determineVatType,
  shouldApplyReverseCharge,
  calculateInvoiceTotals,
  generateInvoiceNumber,
  getLegalNote,
  validateVatId,
  formatCurrency,
};
