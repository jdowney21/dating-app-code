import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UsePipes,
} from '@nestjs/common';
import { ConsentService } from './consent.service';
import { SetConsentDto } from './dto/set-consent.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { StrictValidationPipe } from '../common/validation';
import { CONSENT_PURPOSE_KEYS, ConsentPurpose } from './consent.purposes';
import { BadRequestException } from '@nestjs/common';

@Controller('consent')
@UsePipes(StrictValidationPipe)
export class ConsentController {
  constructor(private readonly consent: ConsentService) {}

  @Get()
  list(@CurrentUser() userId: string) {
    return this.consent.describe(userId);
  }

  @Post()
  set(@CurrentUser() userId: string, @Body() dto: SetConsentDto) {
    return this.consent.set(userId, dto.purpose, dto.granted);
  }

  @Delete(':purpose')
  withdraw(@CurrentUser() userId: string, @Param('purpose') purpose: string) {
    if (!CONSENT_PURPOSE_KEYS.includes(purpose as ConsentPurpose)) {
      throw new BadRequestException('Unknown consent purpose');
    }
    return this.consent.set(userId, purpose as ConsentPurpose, false);
  }
}
