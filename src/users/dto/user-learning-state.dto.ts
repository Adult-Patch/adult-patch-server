import { ApiProperty } from '@nestjs/swagger';
import { ApiSuccessResponseDto } from '../../common/dto/api-success-response.dto.js';

export interface UserLearningState {
  onboardingCompleted: boolean;
  selectedSituation: string;
  selectedInterests: string[];
  experienceLevel: string;
  completedPatchIds: string[];
  completedMissionIds: string[];
  reviewCompletedPatchIds: string[];
  patchSelections: Record<string, string>;
  patchReviewSelections: Record<string, string>;
  patchProgress: Record<string, number>;
  patchCompletedAt: Record<string, string>;
}

export class UserLearningStateDto implements UserLearningState {
  @ApiProperty({ example: false })
  onboardingCompleted: boolean;

  @ApiProperty({ example: 'independence' })
  selectedSituation: string;

  @ApiProperty({ example: ['daily-life', 'finance'], type: [String] })
  selectedInterests: string[];

  @ApiProperty({ example: 'beginner' })
  experienceLevel: string;

  @ApiProperty({ example: ['patch-1'], type: [String] })
  completedPatchIds: string[];

  @ApiProperty({ example: ['patch-1'], type: [String] })
  completedMissionIds: string[];

  @ApiProperty({ example: ['patch-2'], type: [String] })
  reviewCompletedPatchIds: string[];

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { 'patch-1': 'choice-a' },
  })
  patchSelections: Record<string, string>;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string' },
    example: { 'patch-1': 'choice-b' },
  })
  patchReviewSelections: Record<string, string>;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'number' },
    example: { 'patch-1': 2 },
  })
  patchProgress: Record<string, number>;

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'string', format: 'date-time' },
    example: { 'patch-1': '2026-07-29T00:00:00.000Z' },
  })
  patchCompletedAt: Record<string, string>;
}

export class UserLearningStateResponseDto extends ApiSuccessResponseDto {
  @ApiProperty({ type: UserLearningStateDto })
  data: UserLearningStateDto;
}
