import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RiskSeverity, RiskStatus } from '@prisma/client';

export class UpdateRiskDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: RiskSeverity })
  @IsEnum(RiskSeverity)
  @IsOptional()
  severity?: RiskSeverity;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  mitigation?: string;

  @ApiPropertyOptional({ enum: RiskStatus })
  @IsEnum(RiskStatus)
  @IsOptional()
  status?: RiskStatus;
}
