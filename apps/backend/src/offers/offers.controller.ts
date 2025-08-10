import { Controller, Get, Post, Put, Delete, Body, UseGuards, Request, Query, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { CreateOfferDto } from './dto/create-offer.dto';

@ApiTags('Offers')
@Controller('offers')
export class OffersController {
  constructor(private offersService: OffersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active offers' })
  async findAll(@Query() filters: any) {
    return this.offersService.findAll(filters);
  }

  @Get('my-offers')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user offers' })
  async getMyOffers(@Request() req) {
    return this.offersService.findUserOffers(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get offer by ID' })
  async findById(@Param('id') id: string) {
    return this.offersService.findById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new offer' })
  async create(@Request() req, @Body() createOfferDto: CreateOfferDto) {
    return this.offersService.create(req.user.id, createOfferDto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update offer' })
  async update(@Param('id') id: string, @Request() req, @Body() updateOfferDto: Partial<CreateOfferDto>) {
    return this.offersService.update(id, req.user.id, updateOfferDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete offer' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.offersService.delete(id, req.user.id);
  }
}
