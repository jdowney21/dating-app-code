import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { GrowthService } from './growth.service';
import {
  CreateCheckinDto,
  CreateGoalDto,
  UpdateGoalDto,
  UpdateSettingsDto,
} from './dto/growth.dto';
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

@Controller('growth')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('growth.dashboard')
@UsePipes(StrictValidationPipe)
export class GrowthController {
  constructor(private readonly growth: GrowthService) {}

  /** Each section reports consent_needed instead of failing. */
  @Get('dashboard')
  dashboard(@CurrentUser() userId: string) {
    return this.growth.dashboard(userId);
  }

  @Put('settings')
  settings(@CurrentUser() userId: string, @Body() dto: UpdateSettingsDto) {
    return this.growth.updateSettings(userId, dto.hiddenSections);
  }

  @Get('goals')
  @RequiresConsent('coach.private')
  goals(@CurrentUser() userId: string) {
    return this.growth.listGoals(userId);
  }

  @Post('goals')
  @RequiresConsent('coach.private')
  createGoal(@CurrentUser() userId: string, @Body() dto: CreateGoalDto) {
    return this.growth.createGoal(userId, dto);
  }

  @Patch('goals/:id')
  @RequiresConsent('coach.private')
  updateGoal(
    @CurrentUser() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateGoalDto,
  ) {
    return this.growth.updateGoal(userId, id, dto);
  }

  @Delete('goals/:id')
  @HttpCode(204)
  deleteGoal(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.growth.deleteGoal(userId, id);
  }

  @Get('checkins')
  @RequiresConsent('coach.private')
  checkins(@CurrentUser() userId: string) {
    return this.growth.listCheckins(userId);
  }

  @Post('checkins')
  @RequiresConsent('coach.private')
  checkin(@CurrentUser() userId: string, @Body() dto: CreateCheckinDto) {
    return this.growth.createCheckin(userId, dto);
  }
}
