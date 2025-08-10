import { Module } from '@nestjs/common';
import { MatchmakerService } from './matchmaker.service';
import { MatchmakerController } from './matchmaker.controller';

@Module({
  providers: [MatchmakerService],
  controllers: [MatchmakerController],
})
export class MatchmakerModule {}
