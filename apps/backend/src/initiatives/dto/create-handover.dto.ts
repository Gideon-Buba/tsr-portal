import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateHandoverDto {
  @ApiProperty({ example: 'Information Technology Department' })
  @IsString()
  receiving_department: string;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  handover_date: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
