import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsString, Min } from 'class-validator';
import { ActivityStatus, ChangeActivityType } from '@prisma/client';

export class CreateChangeActivityDto {
  @ApiProperty({ enum: ChangeActivityType, example: ChangeActivityType.TRAINING })
  @IsEnum(ChangeActivityType)
  type: ChangeActivityType;

  @ApiProperty({ example: 'Digital Tools Onboarding Workshop — Lagos Zonal Office' })
  @IsString()
  title: string;

  @ApiProperty({ example: 120, description: 'Number of people reached' })
  @IsInt()
  @Min(0)
  reach: number;

  @ApiProperty({ enum: ActivityStatus, example: ActivityStatus.COMPLETED })
  @IsEnum(ActivityStatus)
  status: ActivityStatus;
}
