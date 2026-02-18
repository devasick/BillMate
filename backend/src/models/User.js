import db from '../config/database.js';

const User = {
  create: async (email, hashedPassword, fullName, companyName = null) => {
    const result = await db.query(
      `INSERT INTO users (email, password, full_name, company_name) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, email, full_name, company_name, created_at`,
      [email, hashedPassword, fullName, companyName]
    );
    return result.rows[0];
  },

  findByEmail: async (email) => {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await db.query(
      'SELECT id, email, full_name, company_name, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      fields.push(`${key} = $${paramCount}`);
      values.push(updates[key]);
      paramCount++;
    });

    values.push(id);
    const result = await db.query(
      `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING id, email, full_name, company_name`,
      values
    );
    return result.rows[0];
  }
};

export default User;
