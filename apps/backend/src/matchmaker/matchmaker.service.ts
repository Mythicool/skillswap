import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MatchmakerService {
  constructor(private prisma: PrismaService) {}

  async findMatches(userId: string, skillWanted: string) {
    // Basic matching logic - will be enhanced with AI in Task 5
    return this.prisma.offer.findMany({
      where: {
        skillOffered: {
          contains: skillWanted,
          mode: 'insensitive',
        },
        creatorId: {
          not: userId,
        },
        status: 'ACTIVE',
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
      take: 10,
    });
  }
}
