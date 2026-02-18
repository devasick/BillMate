import db from '../config/database.js';

const Subscription = {
  create: async (userId) => {
    const result = await db.query(
      `INSERT INTO subscriptions (user_id, plan, status) 
       VALUES ($1, 'free', 'active') 
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  },

  findByUserId: async (userId) => {
    const result = await db.query(
      'SELECT * FROM subscriptions WHERE user_id = $1',
      [userId]
    );
    return result.rows[0];
  },

  update: async (userId, updates) => {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      fields.push(`${key} = $${paramCount}`);
      values.push(updates[key]);
      paramCount++;
    });

    values.push(userId);
    const result = await db.query(
      `UPDATE subscriptions SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE user_id = $${paramCount} 
       RETURNING *`,
      values
    );
    return result.rows[0];
  },

  incrementInvoiceCount: async (userId) => {
    const result = await db.query(
      `UPDATE subscriptions SET invoice_count = invoice_count + 1, updated_at = CURRENT_TIMESTAMP 
       WHERE user_id = $1 
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  },

  resetInvoiceCount: async (userId) => {
    const result = await db.query(
      `UPDATE subscriptions SET invoice_count = 0, updated_at = CURRENT_TIMESTAMP 
       WHERE user_id = $1 
       RETURNING *`,
      [userId]
    );
    return result.rows[0];
  },

  findByStripeCustomerId: async (stripeCustomerId) => {
    const result = await db.query(
      'SELECT * FROM subscriptions WHERE stripe_customer_id = $1',
      [stripeCustomerId]
    );
    return result.rows[0];
  }
};

export default Subscription;
