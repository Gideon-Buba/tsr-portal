import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ReadinessLevel } from '@prisma/client';

export class CreateAdoptionRecordDto {
  @ApiProperty({ example: 'Federal Inland Revenue Service' })
  @IsString()
  directorate: string;

  @ApiProperty({ enum: ReadinessLevel, example: ReadinessLevel.MEDIUM })
  @IsEnum(ReadinessLevel)
  readiness_level: ReadinessLevel;

  @ApiPropertyOptional({ example: 'Resistance from mid-level officers; limited digital literacy among field staff' })
  @IsString()
  @IsOptional()
  barriers?: string;

  @ApiPropertyOptional({ example: 'Scheduled two additional capacity-building sessions for Q2' })
  @IsString()
  @IsOptional()
  interventions?: string;
}
