import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { InitiativeStatus } from '@prisma/client';

export class UpdateInitiativeDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sponsor?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  department_owner?: string;

  @ApiPropertyOptional({ enum: InitiativeStatus })
  @IsEnum(InitiativeStatus)
  @IsOptional()
  status?: InitiativeStatus;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  percent_complete?: number;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  start_date?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  target_date?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  actual_completion_date?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  assigned_to_id?: string;
}
