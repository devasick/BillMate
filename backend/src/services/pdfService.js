import PDFDocument from 'pdfkit';
import vatCalculator from '../utils/vatCalculator.js';

/**
 * Generate professional German/EU compliant invoice PDF
 */
export const generateInvoicePDF = async (invoice, user, client) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        size: 'A4', 
        margin: 50,
        info: {
          Title: `Invoice ${invoice.invoice_number}`,
          Author: user.company || user.name,
        }
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const language = invoice.language || user.language || 'de';
      const isGerman = language === 'de';

      // === HEADER SECTION ===
      drawHeader(doc, user, isGerman);

      // === CLIENT SECTION ===
      doc.moveDown(2);
      drawClientInfo(doc, client, isGerman);

      // === INVOICE INFO ===
      doc.moveDown(2);
      drawInvoiceInfo(doc, invoice, isGerman);

      // === LINE ITEMS TABLE ===
      doc.moveDown(2);
      drawItemsTable(doc, invoice, isGerman);

      // === TOTALS ===
      doc.moveDown(1);
      drawTotals(doc, invoice, isGerman);

      // === LEGAL NOTES ===
      doc.moveDown(2);
      drawLegalNotes(doc, invoice, user, isGerman);

      // === PAYMENT INFO ===
      doc.moveDown(2);
      drawPaymentInfo(doc, user, isGerman);

      // === FOOTER ===
      drawFooter(doc, user, isGerman);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Draw header with company info
 */
const drawHeader = (doc, user, isGerman) => {
  doc
    .fontSize(20)
    .font('Helvetica-Bold')
    .text(user.company || user.name, 50, 50);

  doc
    .fontSize(10)
    .font('Helvetica')
    .text(user.address || '', 50, 75)
    .text(`${user.postal_code || ''} ${user.city || ''}`, 50, 88);

  if (user.email) {
    doc.text(user.email, 50, 101);
  }

  if (user.vat_number) {
    const label = isGerman ? 'USt-IdNr.: ' : 'VAT ID: ';
    doc.text(label + user.vat_number, 50, 114);
  }

  if (user.tax_id) {
    const label = isGerman ? 'Steuernr.: ' : 'Tax ID: ';
    doc.text(label + user.tax_id, 50, 127);
  }
};

/**
 * Draw client information
 */
const drawClientInfo = (doc, client, isGerman) => {
  const label = isGerman ? 'Rechnungsempfänger:' : 'Bill to:';
  
  doc
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(label, 50, doc.y);

  doc
    .font('Helvetica')
    .text(client.name, 50, doc.y + 5)
    .text(client.company || '', 50, doc.y + 5);

  if (client.address) {
    doc.text(client.address, 50, doc.y + 5);
  }

  doc.text(`${client.postal_code || ''} ${client.city || ''}`, 50, doc.y + 5);

  if (client.country && client.country !== 'DE') {
    doc.text(client.country, 50, doc.y + 5);
  }

  if (client.vat_number) {
    const label = isGerman ? 'USt-IdNr.: ' : 'VAT ID: ';
    doc.text(label + client.vat_number, 50, doc.y + 5);
  }
};

/**
 * Draw invoice metadata (number, dates)
 */
const drawInvoiceInfo = (doc, invoice, isGerman) => {
  const startY = 200;
  const labels = isGerman ? {
    title: 'RECHNUNG',
    number: 'Rechnungsnummer:',
    date: 'Rechnungsdatum:',
    service: 'Leistungsdatum:',
    customer: 'Kundennummer:',
  } : {
    title: 'INVOICE',
    number: 'Invoice Number:',
    date: 'Invoice Date:',
    service: 'Service Date:',
    customer: 'Customer ID:',
  };

  // Title
  doc
    .fontSize(22)
    .font('Helvetica-Bold')
    .text(labels.title, 350, startY);

  // Metadata
  doc
    .fontSize(10)
    .font('Helvetica');

  const metaY = startY + 30;
  doc.text(labels.number, 350, metaY);
  doc.font('Helvetica-Bold').text(invoice.invoice_number, 480, metaY);

  doc.font('Helvetica').text(labels.date, 350, metaY + 15);
  doc.text(formatDate(invoice.invoice_date, isGerman), 480, metaY + 15);

  if (invoice.service_date_start) {
    const serviceText = invoice.service_date_end && invoice.service_date_end !== invoice.service_date_start
      ? `${formatDate(invoice.service_date_start, isGerman)} - ${formatDate(invoice.service_date_end, isGerman)}`
      : formatDate(invoice.service_date_start, isGerman);
    
    doc.font('Helvetica').text(labels.service, 350, metaY + 30);
    doc.text(serviceText, 480, metaY + 30);
  }

  doc.font('Helvetica').text(labels.customer, 350, metaY + 45);
  doc.text(invoice.client_id.toString(), 480, metaY + 45);
};

/**
 * Draw line items table
 */
const drawItemsTable = (doc, invoice, isGerman) => {
  const tableTop = 330;
  const labels = isGerman ? {
    description: 'Beschreibung',
    quantity: 'Menge',
    unit: 'Einzelpreis',
    vat: 'MwSt.',
    amount: 'Betrag',
  } : {
    description: 'Description',
    quantity: 'Qty',
    unit: 'Unit Price',
    vat: 'VAT',
    amount: 'Amount',
  };

  // Table header
  doc
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(labels.description, 50, tableTop)
    .text(labels.quantity, 280, tableTop, { width: 50, align: 'right' })
    .text(labels.unit, 340, tableTop, { width: 70, align: 'right' })
    .text(labels.vat, 420, tableTop, { width: 50, align: 'right' })
    .text(labels.amount, 480, tableTop, { width: 70, align: 'right' });

  // Header line
  doc
    .moveTo(50, tableTop + 15)
    .lineTo(550, tableTop + 15)
    .stroke();

  // Table rows
  let y = tableTop + 25;
  doc.font('Helvetica');

  const items = typeof invoice.items === 'string' ? JSON.parse(invoice.items) : invoice.items;

  items.forEach((item, index) => {
    const amount = item.gross_amount || (item.quantity * item.unit_price);
    const vatRate = item.vat_rate !== undefined ? item.vat_rate : 19;

    doc
      .text(item.description, 50, y, { width: 220 })
      .text(item.quantity.toString(), 280, y, { width: 50, align: 'right' })
      .text(formatMoney(item.unit_price, isGerman), 340, y, { width: 70, align: 'right' })
      .text(vatRate + '%', 420, y, { width: 50, align: 'right' })
      .text(formatMoney(amount, isGerman), 480, y, { width: 70, align: 'right' });

    y += 20;

    // Add page break if needed
    if (y > 700 && index < items.length - 1) {
      doc.addPage();
      y = 50;
    }
  });

  // Bottom line
  doc
    .moveTo(50, y + 5)
    .lineTo(550, y + 5)
    .stroke();

  doc.y = y + 15;
};

/**
 * Draw totals section
 */
const drawTotals = (doc, invoice, isGerman) => {
  const labels = isGerman ? {
    net: 'Nettobetrag:',
    vat: 'Umsatzsteuer (19%):',
    gross: 'Gesamtbetrag:',
  } : {
    net: 'Net Amount:',
    vat: 'VAT (19%):',
    gross: 'Total Amount:',
  };

  const x = 400;
  let y = doc.y;

  doc.font('Helvetica');

  // Net amount
  doc.text(labels.net, x, y);
  doc.text(formatMoney(invoice.net_amount || 0, isGerman), 480, y, { width: 70, align: 'right' });
  y += 20;

  // VAT amount (if applicable)
  if (invoice.vat_amount > 0) {
    doc.text(labels.vat, x, y);
    doc.text(formatMoney(invoice.vat_amount, isGerman), 480, y, { width: 70, align: 'right' });
    y += 20;
  }

  // Line before total
  doc
    .moveTo(400, y)
    .lineTo(550, y)
    .stroke();
  y += 10;

  // Gross total
  doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(labels.gross, x, y);
  doc.text(formatMoney(invoice.gross_amount || invoice.total, isGerman), 480, y, { width: 70, align: 'right' });

  doc.y = y + 20;
};

/**
 * Draw legal notes (Kleinunternehmer, reverse charge, etc.)
 */
const drawLegalNotes = (doc, invoice, user, isGerman) => {
  doc.fontSize(9).font('Helvetica');

  if (invoice.kleinunternehmer_note || user.is_kleinunternehmer) {
    const note = isGerman
      ? 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'
      : 'No VAT charged according to § 19 UStG (small business regulation).';
    
    doc.text(note, 50, doc.y, { width: 500 });
  }

  if (invoice.reverse_charge) {
    const note = isGerman
      ? 'Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG.'
      : 'Reverse charge procedure applies according to § 13b UStG.';
    
    doc.text(note, 50, doc.y + 5, { width: 500 });
  }

  if (invoice.payment_terms) {
    doc.moveDown(1);
    const label = isGerman ? 'Zahlungsbedingungen: ' : 'Payment Terms: ';
    doc.text(label + invoice.payment_terms, 50, doc.y, { width: 500 });
  }
};

/**
 * Draw payment information
 */
const drawPaymentInfo = (doc, user, isGerman) => {
  if (!user.bank_iban) return;

  const label = isGerman ? 'Bankverbindung:' : 'Bank Details:';

  doc
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(label, 50, doc.y);

  doc.font('Helvetica');

  if (user.bank_name) {
    doc.text(user.bank_name, 50, doc.y + 5);
  }

  doc.text('IBAN: ' + user.bank_iban, 50, doc.y + 5);

  if (user.bank_bic) {
    doc.text('BIC: ' + user.bank_bic, 50, doc.y + 5);
  }
};

/**
 * Draw footer
 */
const drawFooter = (doc, user, isGerman) => {
  const footerY = 750;
  
  doc
    .fontSize(8)
    .font('Helvetica')
    .text(
      `${user.company || user.name} | ${user.address || ''} | ${user.email || ''}`,
      50,
      footerY,
      { align: 'center', width: 500 }
    );
};

/**
 * Format date based on locale
 */
const formatDate = (date, isGerman) => {
  const d = new Date(date);
  return isGerman
    ? d.toLocaleDateString('de-DE')
    : d.toLocaleDateString('en-US');
};

/**
 * Format money based on locale
 */
const formatMoney = (amount, isGerman) => {
  const num = parseFloat(amount) || 0;
  return isGerman
    ? num.toFixed(2).replace('.', ',') + ' €'
    : '€' + num.toFixed(2);
};

export default {
  generateInvoicePDF,
};
