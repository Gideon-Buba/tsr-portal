import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateMilestoneDto {
  @ApiProperty({ example: 'Complete stakeholder mapping' })
  @IsString()
  title: string;

  @ApiProperty({ example: '2026-06-30' })
  @IsDateString()
  due_date: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
