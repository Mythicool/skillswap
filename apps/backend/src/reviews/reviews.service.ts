import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(giverId: string, data: any) {
    return this.prisma.review.create({
      data: {
        ...data,
        giverId,
      },
      include: {
        giver: {
          select: { id: true, name: true, avatar: true },
        },
        receiver: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });
  }

  async findUserReviews(userId: string) {
    return this.prisma.review.findMany({
      where: {
        receiverId: userId,
      },
      include: {
        giver: {
          select: { id: true, name: true, avatar: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
