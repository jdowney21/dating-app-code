import { Controller, Get } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  findMine(@CurrentUser() userId: string) {
    return this.matchesService.findForUser(userId);
  }
}
