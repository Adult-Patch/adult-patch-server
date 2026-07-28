import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateOnboardingDto {
  @ApiProperty({
    example: 'independence',
    maxLength: 50,
    description: '사용자가 선택한 현재 상황',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  selectedSituation: string;

  @ApiProperty({
    example: ['daily-life', 'finance'],
    type: [String],
    minItems: 1,
    maxItems: 2,
    uniqueItems: true,
    description: '사용자가 선택한 관심 분야(1~2개)',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2)
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(50, { each: true })
  selectedInterests: string[];

  @ApiProperty({
    example: 'beginner',
    maxLength: 50,
    description: '사용자가 선택한 경험 수준',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  experienceLevel: string;
}
