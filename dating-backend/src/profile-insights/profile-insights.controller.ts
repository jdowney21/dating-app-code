import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ProfileInsightsService } from './profile-insights.service';
import { AppealDto, HideDto, PublishDto } from './dto/insights.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { StrictValidationPipe } from '../common/validation';
import {
  FeatureFlagGuard,
  RequiresFlag,
} from '../feature-flags/requires-flag.guard';
import {
  ConsentGuard,
  RequiresConsent,
} from '../consent/requires-consent.guard';

/** Disabled by default (flag insights.public) until reviewed. */
@Controller('insights')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('insights.public')
@UsePipes(StrictValidationPipe)
export class ProfileInsightsController {
  constructor(private readonly insights: ProfileInsightsService) {}

  @Get('me/preview')
  @RequiresConsent('insights.public')
  preview(@CurrentUser() userId: string) {
    return this.insights.preview(userId);
  }

  @Post('me/publish')
  @RequiresConsent('insights.public')
  publish(@CurrentUser() userId: string, @Body() dto: PublishDto) {
    return this.insights.publish(userId, dto.keys);
  }

  @Post('me/hide')
  @RequiresConsent('insights.public')
  hide(@CurrentUser() userId: string, @Body() dto: HideDto) {
    return this.insights.hide(userId, dto.key);
  }

  @Post('me/appeal')
  @RequiresConsent('insights.public')
  appeal(@CurrentUser() userId: string, @Body() dto: AppealDto) {
    return this.insights.appeal(userId, dto.key, dto.message);
  }

  @Delete('me')
  @HttpCode(204)
  remove(@CurrentUser() userId: string) {
    return this.insights.removeAll(userId);
  }

  @Get(':userId')
  view(
    @CurrentUser() viewerId: string,
    @Param('userId', new ParseUUIDPipe()) userId: string,
  ) {
    return this.insights.publicFor(viewerId, userId);
  }
}
