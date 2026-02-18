import db from '../config/database.js';

const Invoice = {
  create: async (userId, invoiceData) => {
    const { clientId, invoiceNumber, issueDate, dueDate, notes, items } = invoiceData;
    
    const client = await db.connect();
    try {
      await client.query('BEGIN');

      // Calculate totals
      let subtotal = 0;
      items.forEach(item => {
        subtotal += parseFloat(item.quantity) * parseFloat(item.unitPrice);
      });

      const taxRate = invoiceData.taxRate || 0;
      const taxAmount = (subtotal * taxRate) / 100;
      const total = subtotal + taxAmount;

      // Create invoice
      const invoiceResult = await client.query(
        `INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, 
         subtotal, tax_rate, tax_amount, total, notes, status) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'draft') 
         RETURNING *`,
        [userId, clientId, invoiceNumber, issueDate, dueDate, subtotal, taxRate, taxAmount, total, notes]
      );

      const invoice = invoiceResult.rows[0];

      // Create invoice items
      for (const item of items) {
        const amount = parseFloat(item.quantity) * parseFloat(item.unitPrice);
        await client.query(
          `INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount) 
           VALUES ($1, $2, $3, $4, $5)`,
          [invoice.id, item.description, item.quantity, item.unitPrice, amount]
        );
      }

      await client.query('COMMIT');
      return invoice;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  findByUserId: async (userId, limit = 50, offset = 0) => {
    const result = await db.query(
      `SELECT i.*, c.name as client_name, c.email as client_email, c.company as client_company
       FROM invoices i
       LEFT JOIN clients c ON i.client_id = c.id
       WHERE i.user_id = $1
       ORDER BY i.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  },

  findById: async (id, userId) => {
    const result = await db.query(
      `SELECT i.*, c.name as client_name, c.email as client_email, 
       c.phone as client_phone, c.address as client_address, c.company as client_company
       FROM invoices i
       LEFT JOIN clients c ON i.client_id = c.id
       WHERE i.id = $1 AND i.user_id = $2`,
      [id, userId]
    );
    return result.rows[0];
  },

  findItemsByInvoiceId: async (invoiceId) => {
    const result = await db.query(
      'SELECT * FROM invoice_items WHERE invoice_id = $1 ORDER BY id',
      [invoiceId]
    );
    return result.rows;
  },

  updateStatus: async (id, userId, status) => {
    const result = await db.query(
      `UPDATE invoices SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 AND user_id = $3 
       RETURNING *`,
      [status, id, userId]
    );
    return result.rows[0];
  },

  delete: async (id, userId) => {
    const result = await db.query(
      'DELETE FROM invoices WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0];
  },

  countByUserId: async (userId) => {
    const result = await db.query(
      'SELECT COUNT(*) as count FROM invoices WHERE user_id = $1',
      [userId]
    );
    return parseInt(result.rows[0].count);
  }
};

export default Invoice;
