import {
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ReflectionsService } from './reflections.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  FeatureFlagGuard,
  RequiresFlag,
} from '../feature-flags/requires-flag.guard';
import {
  ConsentGuard,
  RequiresConsent,
} from '../consent/requires-consent.guard';

/** Separate from the existing POST /coach, which is unchanged. */
@Controller('coach/reflections')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('coach.reflections')
@RequiresConsent('coach.private')
export class ReflectionsController {
  constructor(private readonly reflections: ReflectionsService) {}

  @Get()
  list(@CurrentUser() userId: string) {
    return this.reflections.reflect(userId);
  }

  @Post(':id/dismiss')
  @HttpCode(204)
  dismiss(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.reflections.dismiss(userId, id);
  }
}
