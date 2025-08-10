import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MatchmakerService } from './matchmaker.service';

@ApiTags('Matchmaker')
@Controller('matchmaker')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class MatchmakerController {
  constructor(private matchmakerService: MatchmakerService) {}

  @Post('find-matches')
  @ApiOperation({ summary: 'Find skill matches using AI-powered matching' })
  async findMatches(@Request() req, @Body() body: { skillWanted: string }) {
    return this.matchmakerService.findMatches(req.user.id, body.skillWanted);
  }

  @Get('recommendations')
  @ApiOperation({ summary: 'Get personalized recommendations' })
  async getRecommendations(@Request() req) {
    return this.matchmakerService.getPersonalizedRecommendations(req.user.id);
  }

  @Post('extract-skills')
  @ApiOperation({ summary: 'Extract skill tags from text description' })
  async extractSkills(@Body() body: { description: string }) {
    return {
      skills: await this.matchmakerService.extractSkillTags(body.description)
    };
  }
}
