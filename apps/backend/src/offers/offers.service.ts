import { Injectable } from '@nestjs/common';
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
}
