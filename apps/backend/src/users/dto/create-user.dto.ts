import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: 'Amara Okafor' })
  @IsString()
  full_name: string;

  @ApiProperty({ example: 'amara.okafor@nrs.gov.ng' })
  @IsEmail()
  email: string;

  @ApiProperty({ enum: UserRole, example: UserRole.UNIT_HEAD })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiPropertyOptional({ example: 'c1a2b3d4-e5f6-7890-abcd-ef1234567890' })
  @IsUUID()
  @IsOptional()
  department_id?: string;

  @ApiPropertyOptional({ example: 'd4e5f6a7-b8c9-0123-def0-123456789abc' })
  @IsUUID()
  @IsOptional()
  unit_id?: string;
}
