import Proposal from '../models/Proposal.js';
import openaiService from '../services/openaiService.js';

const proposalController = {
  generate: async (req, res) => {
    try {
      const userId = req.user.id;
      const { clientId, title, projectDescription } = req.body;

      // Generate proposal using OpenAI
      const generatedContent = await openaiService.generateProposal(projectDescription);

      // Save proposal
      const proposal = await Proposal.create(userId, {
        clientId,
        title,
        projectDescription,
        generatedContent
      });

      res.status(201).json({
        message: 'Proposal generated successfully',
        proposal
      });
    } catch (error) {
      console.error('Generate proposal error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  getAll: async (req, res) => {
    try {
      const userId = req.user.id;
      const proposals = await Proposal.findByUserId(userId);

      res.json({ proposals });
    } catch (error) {
      console.error('Get proposals error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  getById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const proposal = await Proposal.findById(id, userId);
      
      if (!proposal) {
        return res.status(404).json({ error: 'Proposal not found' });
      }

      res.json({ proposal });
    } catch (error) {
      console.error('Get proposal error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  update: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const proposal = await Proposal.update(id, userId, updates);
      
      if (!proposal) {
        return res.status(404).json({ error: 'Proposal not found' });
      }

      res.json({
        message: 'Proposal updated successfully',
        proposal
      });
    } catch (error) {
      console.error('Update proposal error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  delete: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const proposal = await Proposal.delete(id, userId);
      
      if (!proposal) {
        return res.status(404).json({ error: 'Proposal not found' });
      }

      res.json({ message: 'Proposal deleted successfully' });
    } catch (error) {
      console.error('Delete proposal error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
};

export default proposalController;
