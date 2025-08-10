import { Controller, Get, Post, Put, Body, UseGuards, Request, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user transactions' })
  async findUserTransactions(@Request() req) {
    return this.transactionsService.findUserTransactions(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  async findById(@Param('id') id: string) {
    return this.transactionsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new transaction' })
  async create(@Request() req, @Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsService.create(req.user.id, createTransactionDto);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update transaction status' })
  async updateStatus(@Param('id') id: string, @Request() req, @Body() body: UpdateTransactionStatusDto) {
    return this.transactionsService.updateStatus(id, req.user.id, body.status);
  }
}
