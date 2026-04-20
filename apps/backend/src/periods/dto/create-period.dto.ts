import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString } from 'class-validator';

export class CreatePeriodDto {
  @ApiProperty({ example: 'Q1 2026 Report' })
  @IsString()
  name: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2026-03-31' })
  @IsDateString()
  end_date: string;

  @ApiProperty({ example: '2026-04-10' })
  @IsDateString()
  deadline: string;
}
