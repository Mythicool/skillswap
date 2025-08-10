import { Controller, Get, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get('user/:id')
  @ApiOperation({ summary: 'Get user reviews' })
  async findUserReviews(@Param('id') userId: string) {
    return this.reviewsService.findUserReviews(userId);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create review' })
  async create(@Request() req, @Body() createReviewDto: any) {
    return this.reviewsService.create(req.user.id, createReviewDto);
  }
}
