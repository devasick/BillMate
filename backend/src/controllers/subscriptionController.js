import stripeService from '../services/stripeService.js';

const subscriptionController = {
  createCheckoutSession: async (req, res) => {
    try {
      const userId = req.user.id;
      const userEmail = req.user.email;

      const session = await stripeService.createCheckoutSession(userId, userEmail);

      res.json({ sessionUrl: session.url });
    } catch (error) {
      console.error('Create checkout session error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  createPortalSession: async (req, res) => {
    try {
      const subscription = req.subscription;

      if (!subscription.stripe_customer_id) {
        return res.status(400).json({ error: 'No Stripe customer found' });
      }

      const session = await stripeService.createPortalSession(subscription.stripe_customer_id);

      res.json({ sessionUrl: session.url });
    } catch (error) {
      console.error('Create portal session error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  webhook: async (req, res) => {
    const sig = req.headers['stripe-signature'];

    try {
      await stripeService.handleWebhook(req.body, sig);
      res.json({ received: true });
    } catch (error) {
      console.error('Webhook error:', error);
      res.status(400).json({ error: 'Webhook error' });
    }
  }
};

export default subscriptionController;
