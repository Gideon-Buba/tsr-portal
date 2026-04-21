import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class PostUpdateDto {
  @ApiProperty({ example: 'Completed training for 3 pilot cohorts. On track for Q3 completion.' })
  @IsString()
  content: string;
}
