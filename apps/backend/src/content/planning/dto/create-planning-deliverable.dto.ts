import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { DeliverableStatus, PlanningDeliverableType } from '@prisma/client';

export class CreatePlanningDeliverableDto {
  @ApiProperty({ example: 'NRS Corporate Strategy 2026–2030' })
  @IsString()
  title: string;

  @ApiProperty({ enum: PlanningDeliverableType, example: PlanningDeliverableType.STRATEGY_DOCUMENT })
  @IsEnum(PlanningDeliverableType)
  type: PlanningDeliverableType;

  @ApiProperty({ enum: DeliverableStatus, example: DeliverableStatus.IN_PROGRESS })
  @IsEnum(DeliverableStatus)
  status: DeliverableStatus;

  @ApiPropertyOptional({ example: '2026-06-30' })
  @IsDateString()
  @IsOptional()
  due_date?: string;

  @ApiPropertyOptional({ example: 'Awaiting sign-off from the Transformation Steering Committee' })
  @IsString()
  @IsOptional()
  notes?: string;
}
