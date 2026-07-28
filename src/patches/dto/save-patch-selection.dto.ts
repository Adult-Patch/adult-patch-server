import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class SavePatchSelectionDto {
  @ApiProperty({
    example: 'choice-1',
    maxLength: 100,
    description: '프론트 정적 콘텐츠에서 선택한 선택지 ID',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'choiceId는 공백만 입력할 수 없습니다.' })
  @MaxLength(100)
  choiceId: string;
}
