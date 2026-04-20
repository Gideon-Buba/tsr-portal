import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateMilestoneDto {
  @ApiProperty({ example: 'Complete stakeholder mapping across all 36 directorates' })
  @IsString()
  description: string;

  @ApiProperty({ example: '2026-06-30' })
  @IsDateString()
  due_date: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  completed?: boolean;
}
