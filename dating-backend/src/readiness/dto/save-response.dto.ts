import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SaveResponseDto {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  optionIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reflection?: string;

  @IsOptional()
  @IsBoolean()
  skipped?: boolean;
}
