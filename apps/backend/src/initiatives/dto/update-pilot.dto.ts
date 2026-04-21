import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PilotStatus } from '@prisma/client';

export class UpdatePilotDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  objective?: string;

  @ApiPropertyOptional({ enum: PilotStatus })
  @IsEnum(PilotStatus)
  @IsOptional()
  status?: PilotStatus;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  start_date?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  end_date?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  outcome_summary?: string;

  @ApiPropertyOptional()
  @IsOptional()
  evaluation_metrics?: Record<string, unknown>;
}
