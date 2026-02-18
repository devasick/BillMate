import db from '../config/database.js';

const Client = {
  create: async (userId, clientData) => {
    const { name, email, phone, address, company } = clientData;
    const result = await db.query(
      `INSERT INTO clients (user_id, name, email, phone, address, company) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [userId, name, email, phone, address, company]
    );
    return result.rows[0];
  },

  findByUserId: async (userId) => {
    const result = await db.query(
      'SELECT * FROM clients WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  },

  findById: async (id, userId) => {
    const result = await db.query(
      'SELECT * FROM clients WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rows[0];
  },

  update: async (id, userId, updates) => {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      fields.push(`${key} = $${paramCount}`);
      values.push(updates[key]);
      paramCount++;
    });

    values.push(id, userId);
    const result = await db.query(
      `UPDATE clients SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} AND user_id = $${paramCount + 1} 
       RETURNING *`,
      values
    );
    return result.rows[0];
  },

  delete: async (id, userId) => {
    const result = await db.query(
      'DELETE FROM clients WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0];
  }
};

export default Client;
