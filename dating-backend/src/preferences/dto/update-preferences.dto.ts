import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsString,
  ValidateNested,
} from 'class-validator';
import { IMPORTANCE_LEVELS } from '../dimensions';
import type { Importance } from '../dimensions';

export class PreferenceItemDto {
  @IsString()
  dimensionKey: string;

  @IsString()
  value: string;

  @IsIn(IMPORTANCE_LEVELS)
  importance: Importance;
}

export class UpdatePreferencesDto {
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => PreferenceItemDto)
  preferences: PreferenceItemDto[];
}
