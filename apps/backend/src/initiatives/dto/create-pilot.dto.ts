import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsJSON, IsOptional, IsString } from 'class-validator';
import { PilotStatus } from '@prisma/client';

export class CreatePilotDto {
  @ApiProperty({ example: 'Lagos State e-Filing Pilot' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Validate digital filing workflow at scale before national rollout' })
  @IsString()
  objective: string;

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

  @ApiPropertyOptional({ description: 'JSON object of metrics' })
  @IsOptional()
  evaluation_metrics?: Record<string, unknown>;
}
