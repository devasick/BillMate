import Stripe from 'stripe';
import Subscription from '../models/Subscription.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const stripeService = {
  createCheckoutSession: async (userId, userEmail) => {
    try {
      const session = await stripe.checkout.sessions.create({
        customer_email: userEmail,
        payment_method_types: ['card', 'ideal', 'sepa_debit','paypal'],
        line_items: [
          {
            price: process.env.STRIPE_PRO_PRICE_ID,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${process.env.FRONTEND_URL}/dashboard?success=true`,
        cancel_url: `${process.env.FRONTEND_URL}/pricing?cancelled=true`,
        metadata: {
          userId: userId.toString()
        }
      });

      return session;
    } catch (error) {
      console.error('Stripe checkout error:', error);
      throw error;
    }
  },

  createPortalSession: async (customerId) => {
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${process.env.FRONTEND_URL}/dashboard`,
      });

      return session;
    } catch (error) {
      console.error('Stripe portal error:', error);
      throw error;
    }
  },

  handleWebhook: async (body, signature) => {
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      throw err;
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  }
};

// Webhook handlers
async function handleCheckoutCompleted(session) {
  const userId = parseInt(session.metadata.userId);
  const customerId = session.customer;
  const subscriptionId = session.subscription;

  // Get subscription details
  const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);

  await Subscription.update(userId, {
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    plan: 'pro',
    status: stripeSubscription.status,
    current_period_start: new Date(stripeSubscription.current_period_start * 1000),
    current_period_end: new Date(stripeSubscription.current_period_end * 1000),
    invoice_count: 0
  });

  console.log(`✅ Subscription activated for user ${userId}`);
}

async function handleSubscriptionUpdated(stripeSubscription) {
  const subscription = await Subscription.findByStripeCustomerId(stripeSubscription.customer);
  
  if (!subscription) return;

  await Subscription.update(subscription.user_id, {
    status: stripeSubscription.status,
    current_period_start: new Date(stripeSubscription.current_period_start * 1000),
    current_period_end: new Date(stripeSubscription.current_period_end * 1000)
  });

  console.log(`✅ Subscription updated for user ${subscription.user_id}`);
}

async function handleSubscriptionDeleted(stripeSubscription) {
  const subscription = await Subscription.findByStripeCustomerId(stripeSubscription.customer);
  
  if (!subscription) return;

  await Subscription.update(subscription.user_id, {
    plan: 'free',
    status: 'cancelled',
    stripe_subscription_id: null,
    invoice_count: 0
  });

  console.log(`✅ Subscription cancelled for user ${subscription.user_id}`);
}

async function handlePaymentSucceeded(invoice) {
  const subscription = await Subscription.findByStripeCustomerId(invoice.customer);
  
  if (!subscription) return;

  // Reset invoice count on successful payment (new billing period)
  await Subscription.resetInvoiceCount(subscription.user_id);

  console.log(`✅ Payment succeeded for user ${subscription.user_id}`);
}

async function handlePaymentFailed(invoice) {
  const subscription = await Subscription.findByStripeCustomerId(invoice.customer);
  
  if (!subscription) return;

  console.log(`⚠️ Payment failed for user ${subscription.user_id}`);
  // Optionally send email notification or update status
}

export default stripeService;
