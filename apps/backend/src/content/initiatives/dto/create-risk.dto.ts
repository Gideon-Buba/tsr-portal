import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { RiskSeverity, RiskStatus } from '@prisma/client';

export class CreateRiskDto {
  @ApiProperty({ example: 'Low stakeholder buy-in from legacy directorates may delay rollout' })
  @IsString()
  description: string;

  @ApiProperty({ enum: RiskSeverity, example: RiskSeverity.HIGH })
  @IsEnum(RiskSeverity)
  severity: RiskSeverity;

  @ApiProperty({ enum: RiskStatus, example: RiskStatus.OPEN })
  @IsEnum(RiskStatus)
  status: RiskStatus;
}
