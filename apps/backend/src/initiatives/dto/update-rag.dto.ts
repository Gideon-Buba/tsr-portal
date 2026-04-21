import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { RagStatus } from '@prisma/client';

export class UpdateRagDto {
  @ApiProperty({ enum: RagStatus })
  @IsEnum(RagStatus)
  rag_status: RagStatus;
}
