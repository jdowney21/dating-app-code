import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ReadinessService } from './readiness.service';
import { SaveResponseDto } from './dto/save-response.dto';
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

@Controller('readiness')
@UseGuards(FeatureFlagGuard, ConsentGuard)
@RequiresFlag('readiness.assessment')
@UsePipes(StrictValidationPipe)
export class ReadinessController {
  constructor(private readonly readiness: ReadinessService) {}

  /** Questions are not personal data, so no consent is needed to read them. */
  @Get('questions')
  questions() {
    return this.readiness.listQuestions();
  }

  @Get('summary')
  @RequiresConsent('readiness.assessment')
  summary(@CurrentUser() userId: string) {
    return this.readiness.summary(userId);
  }

  /** Resumes the in-progress assessment, or starts a new one (reassessment). */
  @Post('assessments')
  @RequiresConsent('readiness.assessment')
  start(@CurrentUser() userId: string) {
    return this.readiness.start(userId);
  }

  @Get('assessments/:id')
  @RequiresConsent('readiness.assessment')
  get(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.readiness.getAssessment(userId, id);
  }

  @Put('assessments/:id/responses/:questionKey')
  @RequiresConsent('readiness.assessment')
  save(
    @CurrentUser() userId: string,
    @Param('id') id: string,
    @Param('questionKey') questionKey: string,
    @Body() dto: SaveResponseDto,
  ) {
    return this.readiness.saveResponse(userId, id, questionKey, dto);
  }

  @Post('assessments/:id/complete')
  @RequiresConsent('readiness.assessment')
  complete(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.readiness.complete(userId, id);
  }

  /** Deletion works even after consent is withdrawn. */
  @Delete('assessments/:id')
  @HttpCode(204)
  remove(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.readiness.remove(userId, id);
  }
}
