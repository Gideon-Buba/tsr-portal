import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EvaluationStatus, EvaluationType } from '@prisma/client';

export class CreateEvaluationDto {
  @ApiProperty({ example: 'Taxpayer Education & Outreach Programme 2025' })
  @IsString()
  programme_name: string;

  @ApiProperty({ enum: EvaluationType, example: EvaluationType.IMPACT })
  @IsEnum(EvaluationType)
  evaluation_type: EvaluationType;

  @ApiPropertyOptional({ example: 'Programme reached 1.2M taxpayers; 34% increase in voluntary compliance observed in target zones' })
  @IsString()
  @IsOptional()
  findings?: string;

  @ApiProperty({ enum: EvaluationStatus, example: EvaluationStatus.COMPLETED })
  @IsEnum(EvaluationStatus)
  status: EvaluationStatus;
}
