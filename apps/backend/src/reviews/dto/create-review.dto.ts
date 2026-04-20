import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ReviewDecision } from '@prisma/client';

export class CreateReviewDto {
  @ApiProperty({ enum: ReviewDecision, example: ReviewDecision.APPROVED })
  @IsEnum(ReviewDecision)
  decision: ReviewDecision;

  @ApiPropertyOptional({ example: 'Good progress on all deliverables. Approved for GD review.' })
  @IsString()
  @IsOptional()
  comment?: string;
}
