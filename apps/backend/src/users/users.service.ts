import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        skills: true,
        subscription: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(id: string, data: any) {
    const user = await this.findById(id);

    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        skills: true,
        subscription: true,
      },
    });
  }

  async addSkill(userId: string, skillData: any) {
    return this.prisma.userSkill.create({
      data: {
        ...skillData,
        userId,
      },
    });
  }

  async updateSkill(skillId: string, userId: string, data: any) {
    const skill = await this.prisma.userSkill.findUnique({
      where: { id: skillId },
    });

    if (!skill || skill.userId !== userId) {
      throw new NotFoundException('Skill not found or not owned by user');
    }

    return this.prisma.userSkill.update({
      where: { id: skillId },
      data,
    });
  }

  async deleteSkill(skillId: string, userId: string) {
    const skill = await this.prisma.userSkill.findUnique({
      where: { id: skillId },
    });

    if (!skill || skill.userId !== userId) {
      throw new NotFoundException('Skill not found or not owned by user');
    }

    return this.prisma.userSkill.delete({
      where: { id: skillId },
    });
  }
}
