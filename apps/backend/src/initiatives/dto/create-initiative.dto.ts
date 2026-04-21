import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
import { InitiativeStatus, RagStatus } from '@prisma/client';

export class CreateInitiativeDto {
  @ApiProperty({ example: 'Enterprise Tax Digitalisation Programme' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'End-to-end digitisation of tax filing and payment systems' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'Director General, NRS' })
  @IsString()
  sponsor: string;

  @ApiProperty({ example: 'Monitoring & Evaluation' })
  @IsString()
  department_owner: string;

  @ApiPropertyOptional({ enum: InitiativeStatus, example: InitiativeStatus.PIPELINE })
  @IsEnum(InitiativeStatus)
  @IsOptional()
  status?: InitiativeStatus;

  @ApiPropertyOptional({ enum: RagStatus, example: RagStatus.ON_TRACK })
  @IsEnum(RagStatus)
  @IsOptional()
  rag_status?: RagStatus;

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  percent_complete?: number;

  @ApiPropertyOptional({ example: '2026-01-15' })
  @IsDateString()
  @IsOptional()
  start_date?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsDateString()
  @IsOptional()
  target_date?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  assigned_to_id?: string;
}
