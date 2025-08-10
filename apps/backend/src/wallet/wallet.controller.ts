import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WalletService } from './wallet.service';

@ApiTags('Wallet')
@Controller('wallet')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class WalletController {
  constructor(private walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get wallet balance' })
  async getBalance(@Request() req) {
    return this.walletService.getWalletBalance(req.user.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get credit transaction history' })
  async getHistory(@Request() req) {
    return this.walletService.getCreditHistory(req.user.id);
  }

  @Post('buy-credits')
  @ApiOperation({ summary: 'Purchase credits' })
  async buyCredits(@Request() req, @Body() body: { amount: number; paymentIntentId: string }) {
    return this.walletService.purchaseCredits(req.user.id, body.amount, body.paymentIntentId);
  }
}
