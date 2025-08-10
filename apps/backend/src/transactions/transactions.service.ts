import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionStatus } from './dto/update-transaction-status.dto';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async create(senderId: string, data: any) {
    // Validate offer exists and is active
    const offer = await this.prisma.offer.findUnique({
      where: { id: data.offerId },
      include: { creator: true },
    });

    if (!offer) {
      throw new NotFoundException('Offer not found');
    }

    if (offer.status !== 'ACTIVE') {
      throw new BadRequestException('Offer is not active');
    }

    if (offer.creatorId === senderId) {
      throw new BadRequestException('Cannot create transaction with your own offer');
    }

    // Check if sender has enough credits if required
    if (data.creditsAmount > 0) {
      const sender = await this.prisma.user.findUnique({
        where: { id: senderId },
        select: { credits: true },
      });

      if (!sender || sender.credits < data.creditsAmount) {
        throw new BadRequestException('Insufficient credits');
      }
    }

    return this.prisma.transaction.create({
      data: {
        ...data,
        senderId,
      },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true },
        },
        receiver: {
          select: { id: true, name: true, avatar: true },
        },
        offer: true,
      },
    });
  }

  async findById(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true },
        },
        receiver: {
          select: { id: true, name: true, avatar: true },
        },
        offer: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async updateStatus(id: string, userId: string, status: TransactionStatus) {
    const transaction = await this.findById(id);

    // Only sender or receiver can update status
    if (transaction.senderId !== userId && transaction.receiverId !== userId) {
      throw new ForbiddenException('You can only update your own transactions');
    }

    return this.prisma.transaction.update({
      where: { id },
      data: {
        status,
        ...(status === TransactionStatus.COMPLETED ? { completedAt: new Date() } : {}),
      },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true },
        },
        receiver: {
          select: { id: true, name: true, avatar: true },
        },
        offer: true,
      },
    });
  }

  async findUserTransactions(userId: string) {
    return this.prisma.transaction.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true },
        },
        receiver: {
          select: { id: true, name: true, avatar: true },
        },
        offer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
