const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Stripe plans configuration
const STRIPE_PLANS = {
  STARTER: {
    name: 'Starter',
    description: 'Per studi singoli - fino a 3 aziende',
    price: 29,
    currency: 'eur',
    interval: 'month',
    features: [
      'Fino a 3 aziende clienti',
      'Fino a 50 dipendenti',
      'Gestione presenze base',
      'Calcolo buste paga',
      'Documenti e firme digitali',
      'Supporto email'
    ],
    limits: {
      companies: 3,
      employees: 50,
      storageGB: 10
    }
  },
  PRO: {
    name: 'Professional',
    description: 'Per studi in crescita - fino a 10 aziende',
    price: 79,
    currency: 'eur',
    interval: 'month',
    features: [
      'Fino a 10 aziende clienti',
      'Fino a 200 dipendenti',
      'Tutte le funzioni Starter',
      'Report avanzati',
      'API integrations',
      'Supporto prioritario',
      'Backup automatici'
    ],
    limits: {
      companies: 10,
      employees: 200,
      storageGB: 50
    }
  },
  ENTERPRISE: {
    name: 'Enterprise',
    description: 'Per studi consolidati - illimitato',
    price: 199,
    currency: 'eur',
    interval: 'month',
    features: [
      'Aziende clienti illimitate',
      'Dipendenti illimitati',
      'Tutte le funzioni Pro',
      'Custom branding',
      'Multi-tenant avanzato',
      'Supporto dedicato 24/7',
      'SLA garantito'
    ],
    limits: {
      companies: -1, // unlimited
      employees: -1, // unlimited
      storageGB: 200
    }
  }
};

// Get available plans
router.get('/plans', async (req, res) => {
  try {
    res.json(STRIPE_PLANS);
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Errore durante il recupero dei piani' });
  }
});

// Create checkout session
router.post('/create-checkout-session', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { plan, successUrl, cancelUrl } = req.body;
    const user = req.user;

    if (!STRIPE_PLANS[plan]) {
      return res.status(400).json({ error: 'Piano non valido' });
    }

    // Get or create Stripe customer
    let customer = await prisma.subscription.findFirst({
      where: { tenantId: user.tenantId },
      select: { stripeId: true }
    });

    let customerId = customer?.stripeId;

    if (!customerId) {
      const stripeCustomer = await stripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        metadata: {
          tenantId: user.tenantId,
          userId: user.id
        }
      });
      customerId = stripeCustomer.id;
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: STRIPE_PLANS[plan].currency,
            product_data: {
              name: `Consulente del Lavoro SaaS - ${STRIPE_PLANS[plan].name}`,
              description: STRIPE_PLANS[plan].description,
            },
            unit_amount: STRIPE_PLANS[plan].price * 100, // Convert to cents
            recurring: {
              interval: STRIPE_PLANS[plan].interval,
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl || `${process.env.FRONTEND_URL}/dashboard?success=true`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/dashboard?canceled=true`,
      metadata: {
        tenantId: user.tenantId,
        plan: plan,
        userId: user.id,
      },
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Create checkout session error:', error);
    res.status(500).json({ error: 'Errore durante la creazione della sessione di checkout' });
  }
});

// Create billing portal session
router.post('/create-portal-session', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const user = req.user;

    // Get customer ID
    const subscription = await prisma.subscription.findFirst({
      where: { 
        tenantId: user.tenantId,
        status: 'ACTIVE'
      }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'Nessuna sottoscrizione attiva trovata' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeId,
      return_url: `${process.env.FRONTEND_URL}/dashboard`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Create portal session error:', error);
    res.status(500).json({ error: 'Errore durante la creazione del portale di fatturazione' });
  }
});

// Webhook endpoint for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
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

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Get subscription details
router.get('/subscription', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const user = req.user;

    const subscription = await prisma.subscription.findFirst({
      where: { 
        tenantId: user.tenantId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (!subscription) {
      return res.json({ subscription: null });
    }

    // Get Stripe subscription details
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripeId);

    res.json({
      subscription: {
        ...subscription,
        stripeDetails: {
          currentPeriodStart: stripeSubscription.current_period_start,
          currentPeriodEnd: stripeSubscription.current_period_end,
          cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        }
      }
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({ error: 'Errore durante il recupero della sottoscrizione' });
  }
});

// Cancel subscription
router.post('/cancel-subscription', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const user = req.user;

    const subscription = await prisma.subscription.findFirst({
      where: { 
        tenantId: user.tenantId,
        status: 'ACTIVE'
      }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'Nessuna sottoscrizione attiva trovata' });
    }

    // Cancel at period end
    await stripe.subscriptions.update(subscription.stripeId, {
      cancel_at_period_end: true,
    });

    // Update local subscription
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { 
        cancelAtPeriodEnd: true,
        updatedAt: new Date()
      }
    });

    res.json({ message: 'Sottoscrizione cancellata con successo alla fine del periodo' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Errore durante la cancellazione della sottoscrizione' });
  }
});

// Reactivate subscription
router.post('/reactivate-subscription', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const user = req.user;

    const subscription = await prisma.subscription.findFirst({
      where: { 
        tenantId: user.tenantId,
        status: 'ACTIVE'
      }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'Nessuna sottoscrizione attiva trovata' });
    }

    // Reactivate subscription
    await stripe.subscriptions.update(subscription.stripeId, {
      cancel_at_period_end: false,
    });

    // Update local subscription
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { 
        cancelAtPeriodEnd: false,
        updatedAt: new Date()
      }
    });

    res.json({ message: 'Sottoscrizione riattivata con successo' });
  } catch (error) {
    console.error('Reactivate subscription error:', error);
    res.status(500).json({ error: 'Errore durante la riattivazione della sottoscrizione' });
  }
});

// Webhook handlers
async function handleCheckoutSessionCompleted(session) {
  const { tenantId, plan, userId } = session.metadata;

  // Create or update subscription
  const subscriptionData = {
    stripeId: session.subscription,
    tenantId,
    status: 'ACTIVE',
    plan,
    price: STRIPE_PLANS[plan].price,
    currency: STRIPE_PLANS[plan].currency,
    interval: STRIPE_PLANS[plan].interval,
    currentPeriodStart: new Date(session.created * 1000),
    currentPeriodEnd: new Date((session.created + 30 * 24 * 60 * 60) * 1000), // +30 days
    cancelAtPeriodEnd: false,
  };

  await prisma.subscription.upsert({
    where: { stripeId: session.subscription },
    update: subscriptionData,
    create: subscriptionData
  });

  console.log(`Subscription created/updated for tenant ${tenantId}`);
}

async function handleSubscriptionCreated(subscription) {
  // Already handled in checkout.session.completed
  console.log(`Subscription created: ${subscription.id}`);
}

async function handleSubscriptionUpdated(subscription) {
  const subscriptionRecord = await prisma.subscription.findFirst({
    where: { stripeId: subscription.id }
  });

  if (subscriptionRecord) {
    await prisma.subscription.update({
      where: { id: subscriptionRecord.id },
      data: {
        status: subscription.status.toUpperCase(),
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        updatedAt: new Date()
      }
    });
  }

  console.log(`Subscription updated: ${subscription.id}`);
}

async function handleSubscriptionDeleted(subscription) {
  const subscriptionRecord = await prisma.subscription.findFirst({
    where: { stripeId: subscription.id }
  });

  if (subscriptionRecord) {
    await prisma.subscription.update({
      where: { id: subscriptionRecord.id },
      data: {
        status: 'CANCELED',
        updatedAt: new Date()
      }
    });
  }

  console.log(`Subscription canceled: ${subscription.id}`);
}

async function handlePaymentSucceeded(invoice) {
  console.log(`Payment succeeded for invoice: ${invoice.id}`);
  // Here you could send a confirmation email, update usage limits, etc.
}

async function handlePaymentFailed(invoice) {
  console.log(`Payment failed for invoice: ${invoice.id}`);
  // Here you could send a dunning email, restrict access, etc.
}

module.exports = router;