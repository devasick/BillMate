import Invoice from '../models/Invoice.js';
import Subscription from '../models/Subscription.js';
import pdfService from '../services/pdfService.js';

const invoiceController = {
  create: async (req, res) => {
    try {
      const userId = req.user.id;
      const invoiceData = req.body;

      const invoice = await Invoice.create(userId, invoiceData);

      // Increment invoice count for free users
      if (req.subscription.plan === 'free') {
        await Subscription.incrementInvoiceCount(userId);
      }

      res.status(201).json({
        message: 'Invoice created successfully',
        invoice
      });
    } catch (error) {
      console.error('Create invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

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

  getById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.findById(id, userId);
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      const items = await Invoice.findItemsByInvoiceId(id);

      res.json({ 
        invoice: {
          ...invoice,
          items
        }
      });
    } catch (error) {
      console.error('Get invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  downloadPDF: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.findById(id, userId);
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      const items = await Invoice.findItemsByInvoiceId(id);
      const user = req.user;

      // Generate PDF
      const pdfBuffer = await pdfService.generateInvoicePDF({
        invoice,
        items,
        user
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoice_number}.pdf`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Download PDF error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const { status } = req.body;

      if (!['draft', 'sent', 'paid', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const invoice = await Invoice.updateStatus(id, userId, status);
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json({
        message: 'Invoice status updated',
        invoice
      });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  delete: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const invoice = await Invoice.delete(id, userId);
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
      console.error('Delete invoice error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
};

export default invoiceController;
