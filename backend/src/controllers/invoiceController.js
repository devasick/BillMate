import Invoice from '../models/Invoice.js';
import Client from '../models/Client.js';
import User from '../models/User.js';
import Subscription from '../models/Subscription.js';
import pdfService from '../services/pdfService.js';
import vatCalculator from '../utils/vatCalculator.js';
import pool from '../config/database.js';

const invoiceController = {
  /**
   * Create new invoice with automatic VAT calculation
   */
  create: async (req, res) => {
    try {
      const userId = req.user.id;
      // Accept both camelCase (frontend) and snake_case
      const client_id = req.body.client_id || req.body.clientId;
      const { items, payment_terms, service_date_start, service_date_end } = req.body;

      if (!client_id) {
        return res.status(400).json({ error: 'Client ID is required' });
      }

      // Get user and client details for VAT calculation
      const user = await User.findById(userId);
      const client = await Client.findById(client_id, userId);

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      // Determine VAT type and calculate totals
      const vatType = vatCalculator.determineVatType(user, client);
      const calculations = vatCalculator.calculateInvoiceTotals(items, vatType);

      // Generate sequential invoice number
      const invoiceNumber = await vatCalculator.generateInvoiceNumber(pool, userId);

      // Create invoice with calculated values
      const invoiceData = {
        invoice_number: invoiceNumber,
        client_id,
        invoice_date: new Date(),
        service_date_start: service_date_start || new Date(),
        service_date_end: service_date_end || new Date(),
        payment_terms: payment_terms || 'Payment due within 14 days',
        items: calculations.items,
        net_amount: calculations.net_amount,
        vat_amount: calculations.vat_amount,
        gross_amount: calculations.gross_amount,
        total: calculations.gross_amount,
        vat_type: calculations.vat_type,
        reverse_charge: calculations.reverse_charge,
        kleinunternehmer_note: calculations.kleinunternehmer_note,
        language: user.language || 'de',
        currency: 'EUR',
        status: 'draft',
      };

      const invoice = await Invoice.create(userId, invoiceData);

      // Increment invoice count for free users
      if (req.subscription.plan === 'free') {
        await Subscription.incrementInvoiceCount(userId);
      }

      res.status(201).json({
        message: 'Invoice created successfully',
        invoice,
      });
    } catch (error) {
      console.error('Create invoice error:', error);
      res.status(500).json({ error: 'Server error', details: error.message });
    }
  },

  /**
   * Get all invoices for user
   */
  getAll: async (req, res) => {
    try {
      const userId = req.user.id;
      const invoices = await Invoice.findByUserId(userId);

      res.json({ invoices });
    } catch (error) {
      console.error('Get invoices error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Get single invoice by ID
   */
  getById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.findById(id, userId);

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      // Fetch invoice items
      const items = await Invoice.findItemsByInvoiceId(id);
      invoice.items = items;

      res.json({ invoice });
    } catch (error) {
      console.error('Get invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Update invoice
   */
  update: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      // If items are being updated, recalculate VAT
      if (updates.items) {
        const user = await User.findById(userId);
        const invoice = await Invoice.findById(id, userId);
        const client = await Client.findById(invoice.client_id, userId);

        const vatType = vatCalculator.determineVatType(user, client);
        const calculations = vatCalculator.calculateInvoiceTotals(updates.items, vatType);

        updates.items = calculations.items;
        updates.net_amount = calculations.net_amount;
        updates.vat_amount = calculations.vat_amount;
        updates.gross_amount = calculations.gross_amount;
        updates.total = calculations.gross_amount;
      }

      const invoice = await Invoice.update(id, userId, updates);

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json({
        message: 'Invoice updated successfully',
        invoice,
      });
    } catch (error) {
      console.error('Update invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Delete invoice
   */
  delete: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.findById(id, userId);
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      await Invoice.delete(id, userId);

      res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
      console.error('Delete invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Generate PDF for invoice
   */
  generatePdf: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.findById(id, userId);

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      // Get user and client for PDF
      const user = await User.findById(userId);
      const client = await Client.findById(invoice.client_id, userId);

      const pdfBuffer = await pdfService.generateInvoicePDF(invoice, user, client);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoice_number}.pdf`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Generate PDF error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Preview invoice totals before saving (for UI)
   */
  previewCalculation: async (req, res) => {
    try {
      const userId = req.user.id;
      const { client_id, items } = req.body;

      const user = await User.findById(userId);
      const client = await Client.findById(client_id, userId);

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const vatType = vatCalculator.determineVatType(user, client);
      const calculations = vatCalculator.calculateInvoiceTotals(items, vatType);

      res.json({
        preview: {
          ...calculations,
          legalNote: vatCalculator.getLegalNote(vatType.type, user.language),
        },
      });
    } catch (error) {
      console.error('Preview calculation error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  /**
   * Update invoice status
   */
  updateStatus: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const { status } = req.body;

      const invoice = await Invoice.updateStatus(id, userId, status);

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json({
        message: 'Invoice status updated successfully',
        invoice,
      });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },
};

export default invoiceController;
