import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { RelationshipAnalyticsService } from './relationship-analytics.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  FeatureFlagGuard,
  RequiresFlag,
} from '../feature-flags/requires-flag.guard';
import {
  ConsentGuard,
  RequiresConsent,
} from '../consent/requires-consent.guard';

@Controller('analytics')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('analytics.relationship')
export class RelationshipAnalyticsController {
  constructor(private readonly analytics: RelationshipAnalyticsService) {}

  /** The user's own private metrics. There is no endpoint for anyone else's. */
  @Get('me')
  @RequiresConsent('analytics.behavioral')
  me(@CurrentUser() userId: string, @Query('refresh') refresh?: string) {
    return this.analytics.forUser(userId, refresh === 'true');
  }
}
