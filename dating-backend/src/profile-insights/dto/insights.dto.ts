import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class PublishDto {
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  keys: string[];
}

export class HideDto {
  @IsString()
  key: string;
}

export class AppealDto {
  @IsString()
  key: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}
