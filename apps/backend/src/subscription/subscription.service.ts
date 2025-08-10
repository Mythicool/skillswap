import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubscriptionService {
  constructor(private prisma: PrismaService) {}

  async getSubscriptionStatus(userId: string) {
    return this.prisma.subscription.findUnique({
      where: { userId },
    });
  }

  async createSubscription(userId: string, data: any) {
    return this.prisma.subscription.create({
      data: {
        ...data,
        userId,
      },
    });
  }
}
