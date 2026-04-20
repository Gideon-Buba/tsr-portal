import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { KpiTrend } from '@prisma/client';

export class CreateKpiDto {
  @ApiProperty({ example: 'Tax Filing Compliance Rate' })
  @IsString()
  metric_name: string;

  @ApiProperty({ example: 85 })
  @IsNumber()
  target: number;

  @ApiProperty({ example: 78.4 })
  @IsNumber()
  actual: number;

  @ApiProperty({ example: '%' })
  @IsString()
  unit_label: string;

  @ApiProperty({ enum: KpiTrend, example: KpiTrend.UP })
  @IsEnum(KpiTrend)
  trend: KpiTrend;

  @ApiPropertyOptional({ example: 'Improvement driven by SMS reminder campaigns in March' })
  @IsString()
  @IsOptional()
  notes?: string;
}
