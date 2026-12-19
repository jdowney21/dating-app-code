import { IsBoolean, IsIn } from 'class-validator';
import { CONSENT_PURPOSE_KEYS } from '../consent.purposes';
import type { ConsentPurpose } from '../consent.purposes';

export class SetConsentDto {
  @IsIn(CONSENT_PURPOSE_KEYS)
  purpose: ConsentPurpose;

  @IsBoolean()
  granted: boolean;
}
