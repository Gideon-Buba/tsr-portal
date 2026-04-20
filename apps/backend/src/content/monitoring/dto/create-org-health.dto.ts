import { ApiPropertyOptional } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateOrgHealthDto {
  @ApiProperty({ example: 'Employee Engagement' })
  @IsString()
  dimension: string;

  @ApiPropertyOptional({ example: 72.5, description: 'Score out of 100' })
  @IsNumber()
  @IsOptional()
  score?: number;

  @ApiPropertyOptional({ example: 'Engagement levels remain moderate; field staff report unclear KPI communication' })
  @IsString()
  @IsOptional()
  assessment?: string;

  @ApiPropertyOptional({ example: 'Introduce quarterly performance dialogues between unit heads and their teams' })
  @IsString()
  @IsOptional()
  recommendations?: string;
}
