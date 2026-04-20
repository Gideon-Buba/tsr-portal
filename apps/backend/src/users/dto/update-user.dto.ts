import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { UserRole, UserStatus } from '@prisma/client';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Amara Okafor' })
  @IsString()
  @IsOptional()
  full_name?: string;

  @ApiPropertyOptional({ enum: UserRole, example: UserRole.DEPT_HEAD })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({ enum: UserStatus, example: UserStatus.ACTIVE })
  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;

  @ApiPropertyOptional({ example: 'c1a2b3d4-e5f6-7890-abcd-ef1234567890' })
  @IsUUID()
  @IsOptional()
  department_id?: string;

  @ApiPropertyOptional({ example: 'd4e5f6a7-b8c9-0123-def0-123456789abc' })
  @IsUUID()
  @IsOptional()
  unit_id?: string;
}
