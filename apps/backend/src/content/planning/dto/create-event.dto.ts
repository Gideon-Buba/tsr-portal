import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { EventType } from '@prisma/client';

export class CreateEventDto {
  @ApiProperty({ example: 'Q1 2026 All-Staff Town Hall' })
  @IsString()
  title: string;

  @ApiProperty({ enum: EventType, example: EventType.TOWN_HALL })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({ example: '2026-03-15' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 340 })
  @IsInt()
  @Min(0)
  attendee_count: number;

  @ApiPropertyOptional({ example: 'Reaffirmed commitment to digital transformation roadmap; Q2 targets reviewed' })
  @IsString()
  @IsOptional()
  outcomes?: string;

  @ApiPropertyOptional({ example: 'All HODs to submit unit readiness reports by April 30' })
  @IsString()
  @IsOptional()
  action_items?: string;
}
