import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';

@ApiTags('Subscription')
@Controller('subscription')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  @Get('status')
  @ApiOperation({ summary: 'Get subscription status' })
  async getStatus(@Request() req) {
    return this.subscriptionService.getSubscriptionStatus(req.user.id);
  }

  @Post('create')
  @ApiOperation({ summary: 'Create subscription' })
  async create(@Request() req, @Body() createSubscriptionDto: any) {
    return this.subscriptionService.createSubscription(req.user.id, createSubscriptionDto);
  }
}
