import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Put,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { PreferencesService } from './preferences.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { StrictValidationPipe } from '../common/validation';
import {
  ConsentGuard,
  RequiresConsent,
} from '../consent/requires-consent.guard';
import {
  FeatureFlagGuard,
  RequiresFlag,
} from '../feature-flags/requires-flag.guard';

@Controller('preferences')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('readiness.assessment')
@UsePipes(StrictValidationPipe)
export class PreferencesController {
  constructor(private readonly preferences: PreferencesService) {}

  @Get('dimensions')
  dimensions() {
    return this.preferences.listDimensions();
  }

  @Get()
  @RequiresConsent('matching.personalization')
  mine(@CurrentUser() userId: string) {
    return this.preferences.forUser(userId);
  }

  @Put()
  @RequiresConsent('matching.personalization')
  update(@CurrentUser() userId: string, @Body() dto: UpdatePreferencesDto) {
    return this.preferences.replace(userId, dto.preferences);
  }

  @Delete()
  @HttpCode(204)
  clear(@CurrentUser() userId: string) {
    return this.preferences.deleteAllForUser(userId);
  }
}
