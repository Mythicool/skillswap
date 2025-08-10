import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const stripeSecretKey = this.configService.get('STRIPE_SECRET_KEY');
    if (stripeSecretKey) {
      this.stripe = new Stripe(stripeSecretKey, {
        apiVersion: '2022-11-15',
      });
    }
  }

  async createPaymentIntent(userId: string, amount: number, currency = 'usd') {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency,
        metadata: {
          userId,
          type: 'credit_purchase',
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error) {
      throw new BadRequestException('Failed to create payment intent');
    }
  }

  async confirmPayment(paymentIntentId: string) {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === 'succeeded') {
        const userId = paymentIntent.metadata.userId;
        const amount = Math.floor(paymentIntent.amount / 100); // Convert back from cents
        
        // Calculate credits (1 USD = 10 credits)
        const credits = amount * 10;

        // Add credits to user account
        await this.prisma.$transaction(async (tx) => {
          await tx.user.update({
            where: { id: userId },
            data: {
              credits: {
                increment: credits,
              },
            },
          });

          await tx.creditTransaction.create({
            data: {
              userId,
              type: 'PURCHASED',
              amount: credits,
              description: `Purchased ${credits} credits for $${amount}`,
              stripePaymentIntentId: paymentIntentId,
            },
          });
        });

        return { success: true, credits };
      }

      return { success: false, status: paymentIntent.status };
    } catch (error) {
      throw new BadRequestException('Failed to confirm payment');
    }
  }

  async createSubscription(userId: string, priceId: string) {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    try {
      // Get or create customer
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { subscription: true },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      let customerId = user.subscription?.stripeCustomerId;

      if (!customerId) {
        const customer = await this.stripe.customers.create({
          email: user.email,
          metadata: { userId },
        });
        customerId = customer.id;
      }

      // Create subscription
      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update or create subscription record
      await this.prisma.subscription.upsert({
        where: { userId },
        update: {
          stripeSubscriptionId: subscription.id,
          status: 'INACTIVE', // Will be updated by webhook
        },
        create: {
          userId,
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscription.id,
          status: 'INACTIVE',
          plan: 'PREMIUM',
        },
      });

      const invoice = subscription.latest_invoice as Stripe.Invoice;
      const paymentIntent = invoice.payment_intent as Stripe.PaymentIntent;

      return {
        subscriptionId: subscription.id,
        clientSecret: paymentIntent.client_secret,
      };
    } catch (error) {
      throw new BadRequestException('Failed to create subscription');
    }
  }

  async cancelSubscription(userId: string) {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    try {
      const subscription = await this.prisma.subscription.findUnique({
        where: { userId },
      });

      if (!subscription?.stripeSubscriptionId) {
        throw new BadRequestException('No active subscription found');
      }

      await this.stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

      await this.prisma.subscription.update({
        where: { userId },
        data: { status: 'CANCELLED' },
      });

      return { success: true };
    } catch (error) {
      throw new BadRequestException('Failed to cancel subscription');
    }
  }

  async handleWebhook(signature: string, payload: Buffer) {
    if (!this.stripe) {
      throw new BadRequestException('Stripe not configured');
    }

    const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new BadRequestException('Webhook secret not configured');
    }

    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret,
      );

      switch (event.type) {
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
      }

      return { received: true };
    } catch (error) {
      throw new BadRequestException('Webhook signature verification failed');
    }
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
    const subscriptionId = invoice.subscription as string;
    
    await this.prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscriptionId },
      data: { status: 'ACTIVE' },
    });

    // Update user premium status
    const subscription = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscriptionId },
    });

    if (subscription) {
      await this.prisma.user.update({
        where: { id: subscription.userId },
        data: { isPremium: true },
      });
    }
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    const status = this.mapStripeStatus(subscription.status);
    
    await this.prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: {
        status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });

    // Update user premium status
    const subscriptionRecord = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription.id },
    });

    if (subscriptionRecord) {
      await this.prisma.user.update({
        where: { id: subscriptionRecord.userId },
        data: { isPremium: status === 'ACTIVE' },
      });
    }
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    await this.prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { status: 'CANCELLED' },
    });

    // Update user premium status
    const subscriptionRecord = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription.id },
    });

    if (subscriptionRecord) {
      await this.prisma.user.update({
        where: { id: subscriptionRecord.userId },
        data: { isPremium: false },
      });
    }
  }

  private mapStripeStatus(stripeStatus: string): 'ACTIVE' | 'INACTIVE' | 'CANCELLED' | 'PAST_DUE' {
    switch (stripeStatus) {
      case 'active':
        return 'ACTIVE';
      case 'past_due':
        return 'PAST_DUE';
      case 'canceled':
      case 'unpaid':
        return 'CANCELLED';
      default:
        return 'INACTIVE';
    }
  }
}
