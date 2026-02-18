import Client from '../models/Client.js';

const clientController = {
  create: async (req, res) => {
    try {
      const userId = req.user.id;
      const clientData = req.body;

      const client = await Client.create(userId, clientData);

      res.status(201).json({
        message: 'Client created successfully',
        client
      });
    } catch (error) {
      console.error('Create client error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  getAll: async (req, res) => {
    try {
      const userId = req.user.id;
      const clients = await Client.findByUserId(userId);

      res.json({ clients });
    } catch (error) {
      console.error('Get clients error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  getById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const client = await Client.findById(id, userId);
      
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json({ client });
    } catch (error) {
      console.error('Get client error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  update: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const client = await Client.update(id, userId, updates);
      
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json({
        message: 'Client updated successfully',
        client
      });
    } catch (error) {
      console.error('Update client error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  delete: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const client = await Client.delete(id, userId);
      
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json({ message: 'Client deleted successfully' });
    } catch (error) {
      console.error('Delete client error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
};

export default clientController;
