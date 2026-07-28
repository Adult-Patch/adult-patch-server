import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class SavePatchProgressDto {
  @ApiProperty({
    example: 2,
    minimum: 1,
    maximum: 3,
    description: '현재 패치 학습 단계',
  })
  @IsInt()
  @Min(1)
  @Max(3)
  step: number;
}
