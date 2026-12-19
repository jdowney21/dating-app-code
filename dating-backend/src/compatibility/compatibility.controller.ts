import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { CompatibilityService } from './compatibility.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  FeatureFlagGuard,
  RequiresFlag,
} from '../feature-flags/requires-flag.guard';
import {
  ConsentGuard,
  RequiresConsent,
} from '../consent/requires-consent.guard';

/** Visible comparison. Flag compatibility.visible is OFF until reviewed. */
@Controller('compatibility')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('compatibility.visible')
@RequiresConsent('matching.personalization')
export class CompatibilityController {
  constructor(private readonly compatibility: CompatibilityService) {}

  @Get(':userId')
  compare(
    @CurrentUser() viewerId: string,
    @Param('userId', new ParseUUIDPipe()) userId: string,
  ) {
    return this.compatibility.compare(viewerId, userId);
  }
}
