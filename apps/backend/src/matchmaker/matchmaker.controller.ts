import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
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
  @ApiOperation({ summary: 'Find skill matches' })
  async findMatches(@Request() req, @Body() body: { skillWanted: string }) {
    return this.matchmakerService.findMatches(req.user.id, body.skillWanted);
  }
}
