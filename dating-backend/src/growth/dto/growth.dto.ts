import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const DASHBOARD_SECTIONS = [
  'assessment',
  'preferences',
  'strengths',
  'growth',
  'reflections',
  'burnout',
  'goals',
  'history',
  'changes',
] as const;

export class CreateGoalDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;
}

export class UpdateGoalDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsIn(['active', 'done', 'archived'])
  status?: 'active' | 'done' | 'archived';
}

export class CreateCheckinDto {
  @IsInt()
  @Min(1)
  @Max(5)
  energy: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class UpdateSettingsDto {
  @IsArray()
  @ArrayMaxSize(DASHBOARD_SECTIONS.length)
  @IsIn(DASHBOARD_SECTIONS, { each: true })
  hiddenSections: string[];
}
