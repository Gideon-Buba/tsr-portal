import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RiskSeverity } from '@prisma/client';

export class CreateRiskDto {
  @ApiProperty({ example: 'Low stakeholder buy-in may delay rollout' })
  @IsString()
  description: string;

  @ApiProperty({ enum: RiskSeverity })
  @IsEnum(RiskSeverity)
  severity: RiskSeverity;

  @ApiPropertyOptional({ example: 'Engage stakeholders early with dedicated workshops' })
  @IsString()
  @IsOptional()
  mitigation?: string;
}
