import { Controller, Get, Post, Body, UseGuards, Request, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OffersService } from './offers.service';

@ApiTags('Offers')
@Controller('offers')
export class OffersController {
  constructor(private offersService: OffersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active offers' })
  async findAll(@Query() filters: any) {
    return this.offersService.findAll(filters);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new offer' })
  async create(@Request() req, @Body() createOfferDto: any) {
    return this.offersService.create(req.user.id, createOfferDto);
  }
}
