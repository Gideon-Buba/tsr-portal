import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSwOperationalDto {
  @ApiProperty({ example: 'Applications Processed' })
  @IsString()
  metric_name: string;

  @ApiProperty({ example: 1842 })
  @IsNumber()
  value: number;

  @ApiProperty({ example: 'applications' })
  @IsString()
  unit_label: string;

  @ApiPropertyOptional({ example: '14% increase from Q4 2025 baseline due to portal enhancements' })
  @IsString()
  @IsOptional()
  notes?: string;
}
