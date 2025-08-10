import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateFirebaseUser(firebaseUid: string, email: string, name: string, avatar?: string) {
    let user = await this.prisma.user.findUnique({
      where: { firebaseUid },
      include: {
        skills: true,
        subscription: true,
      },
    });

    if (!user) {
      // Create new user
      user = await this.prisma.user.create({
        data: {
          firebaseUid,
          email,
          name,
          avatar,
        },
        include: {
          skills: true,
          subscription: true,
        },
      });
    } else if (avatar && user.avatar !== avatar) {
      // Update avatar if it has changed
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { avatar },
        include: {
          skills: true,
          subscription: true,
        },
      });
    }

    return user;
  }

  async generateJwtToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        subscription: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}
