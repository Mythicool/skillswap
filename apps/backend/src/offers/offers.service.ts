import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OffersService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: any = {}) {
    return this.prisma.offer.findMany({
      where: {
        status: 'ACTIVE',
        ...filters,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    const offer = await this.prisma.offer.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
          },
        },
      },
    });

    if (!offer) {
      throw new NotFoundException('Offer not found');
    }

    return offer;
  }

  async create(creatorId: string, data: any) {
    return this.prisma.offer.create({
      data: {
        ...data,
        creatorId,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
          },
        },
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    const offer = await this.findById(id);

    if (offer.creatorId !== userId) {
      throw new ForbiddenException('You can only update your own offers');
    }

    return this.prisma.offer.update({
      where: { id },
      data,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
          },
        },
      },
    });
  }

  async delete(id: string, userId: string) {
    const offer = await this.findById(id);

    if (offer.creatorId !== userId) {
      throw new ForbiddenException('You can only delete your own offers');
    }

    return this.prisma.offer.delete({
      where: { id },
    });
  }

  async findUserOffers(userId: string) {
    return this.prisma.offer.findMany({
      where: { creatorId: userId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
