import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsInt, IsString, Max, Min } from 'class-validator';
import { RagStatus } from '@prisma/client';

export class CreateInitiativeEntryDto {
  @ApiProperty({ example: 'Enterprise Tax Digitalisation Programme' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Director General, NRS' })
  @IsString()
  sponsor: string;

  @ApiProperty({ enum: RagStatus, example: RagStatus.ON_TRACK })
  @IsEnum(RagStatus)
  rag_status: RagStatus;

  @ApiProperty({ example: 65, minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  percent_complete: number;

  @ApiProperty({ example: '2026-09-30' })
  @IsDateString()
  target_date: string;
}
