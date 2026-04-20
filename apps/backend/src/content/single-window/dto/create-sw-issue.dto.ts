import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { IssueSeverity, IssueStatus } from '@prisma/client';

export class CreateSwIssueDto {
  @ApiProperty({ example: 'Document upload failures on the taxpayer self-service portal' })
  @IsString()
  title: string;

  @ApiProperty({ enum: IssueSeverity, example: IssueSeverity.HIGH })
  @IsEnum(IssueSeverity)
  severity: IssueSeverity;

  @ApiProperty({ enum: IssueStatus, example: IssueStatus.OPEN })
  @IsEnum(IssueStatus)
  status: IssueStatus;

  @ApiPropertyOptional({ example: 'Affects PDF uploads over 2MB; workaround via email submission in place pending patch' })
  @IsString()
  @IsOptional()
  notes?: string;
}
