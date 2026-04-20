import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class AcceptInviteDto {
  @ApiProperty({ example: 'a3f8c2d1e9b74f6a8c2d1e9b74f6a8c2d1e9b74f6a8c2d1e9b74f6a8c2d1e9b7' })
  @IsString()
  token: string;

  @ApiProperty({ example: 'Str0ng#Pass!' })
  @IsString()
  @MinLength(8)
  password: string;
}
