import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  async getWalletBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return { credits: user.credits };
  }

  async getCreditHistory(userId: string) {
    return this.prisma.creditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async addCredits(userId: string, amount: number, description: string, type: 'EARNED' | 'PURCHASED' | 'REFUNDED' = 'EARNED') {
    return this.prisma.$transaction(async (tx) => {
      // Update user credits
      await tx.user.update({
        where: { id: userId },
        data: {
          credits: {
            increment: amount,
          },
        },
      });

      // Record transaction
      return tx.creditTransaction.create({
        data: {
          userId,
          type,
          amount,
          description,
        },
      });
    });
  }

  async spendCredits(userId: string, amount: number, description: string) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { credits: true },
      });

      if (!user || user.credits < amount) {
        throw new BadRequestException('Insufficient credits');
      }

      // Update user credits
      await tx.user.update({
        where: { id: userId },
        data: {
          credits: {
            decrement: amount,
          },
        },
      });

      // Record transaction
      return tx.creditTransaction.create({
        data: {
          userId,
          type: 'SPENT',
          amount: -amount,
          description,
        },
      });
    });
  }

  async purchaseCredits(userId: string, amount: number, stripePaymentIntentId: string) {
    return this.addCredits(userId, amount, `Purchased ${amount} credits`, 'PURCHASED');
  }
}
