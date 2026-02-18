import db from '../config/database.js';

const Proposal = {
  create: async (userId, proposalData) => {
    const { clientId, title, projectDescription, generatedContent } = proposalData;
    const result = await db.query(
      `INSERT INTO proposals (user_id, client_id, title, project_description, generated_content, status) 
       VALUES ($1, $2, $3, $4, $5, 'draft') 
       RETURNING *`,
      [userId, clientId, title, projectDescription, generatedContent]
    );
    return result.rows[0];
  },

  findByUserId: async (userId) => {
    const result = await db.query(
      `SELECT p.*, c.name as client_name, c.company as client_company
       FROM proposals p
       LEFT JOIN clients c ON p.client_id = c.id
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  findById: async (id, userId) => {
    const result = await db.query(
      `SELECT p.*, c.name as client_name, c.email as client_email, c.company as client_company
       FROM proposals p
       LEFT JOIN clients c ON p.client_id = c.id
       WHERE p.id = $1 AND p.user_id = $2`,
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
      `UPDATE proposals SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} AND user_id = $${paramCount + 1} 
       RETURNING *`,
      values
    );
    return result.rows[0];
  },

  delete: async (id, userId) => {
    const result = await db.query(
      'DELETE FROM proposals WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0];
  }
};

export default Proposal;
