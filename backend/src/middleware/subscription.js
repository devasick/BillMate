import Subscription from '../models/Subscription.js';

const checkSubscription = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Get user's subscription
    const subscription = await Subscription.findByUserId(userId);
    
    if (!subscription) {
      // Create free subscription if it doesn't exist (for legacy users)
      const newSubscription = await Subscription.create(userId);
      req.subscription = newSubscription;
      return next();
    }

    // Attach subscription to request
    req.subscription = subscription;
    next();
  } catch (error) {
    console.error('Subscription middleware error:', error);
    return res.status(500).json({ error: 'Server error checking subscription' });
  }
};

const checkInvoiceLimit = async (req, res, next) => {
  try {
    const subscription = req.subscription;
    const freeLimit = parseInt(process.env.FREE_INVOICE_LIMIT || 3);

    // Pro users have unlimited
    if (subscription.plan === 'pro' && subscription.status === 'active') {
      return next();
    }

    // Free users check limit
    if (subscription.invoice_count >= freeLimit) {
      return res.status(403).json({ 
        error: 'Invoice limit reached',
        message: `You've reached your limit of ${freeLimit} invoices. Upgrade to Pro for unlimited invoices.`,
        limit: freeLimit,
        current: subscription.invoice_count
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
};

const checkProFeature = async (req, res, next) => {
  try {
    const subscription = req.subscription;

    if (subscription.plan !== 'pro' || subscription.status !== 'active') {
      return res.status(403).json({ 
        error: 'Pro feature',
        message: 'This feature is only available for Pro subscribers. Upgrade to access AI proposals.'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
};

export {
  checkSubscription,
  checkInvoiceLimit,
  checkProFeature
};
