import { describe, expect, it, jest } from '@jest/globals';
import { HTTP_CODE_METADATA } from '@nestjs/common/constants';
import type { UpdateOnboardingDto } from './dto/update-onboarding.dto.js';
import type { UserLearningState } from './dto/user-learning-state.dto.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

const state: UserLearningState = {
  onboardingCompleted: false,
  selectedSituation: '',
  selectedInterests: [],
  experienceLevel: '',
  completedPatchIds: [],
  completedMissionIds: [],
  reviewCompletedPatchIds: [],
  patchSelections: {},
  patchReviewSelections: {},
  patchProgress: {},
  patchCompletedAt: {},
};

describe('UsersController', () => {
  it('상태 조회를 공통 성공 응답 형식으로 반환한다', async () => {
    const getLearningStateMock = jest
      .fn<() => Promise<UserLearningState>>()
      .mockResolvedValue(state);
    const usersService = {
      getLearningState: getLearningStateMock,
    } as unknown as UsersService;
    const controller = new UsersController(usersService);

    const result = await controller.getLearningState();

    expect(getLearningStateMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      success: true,
      code: 'SUCCESS',
      message: '사용자 학습 상태를 조회했습니다.',
      data: state,
      timestamp: expect.any(String),
    });
  });

  it('온보딩 저장을 공통 성공 응답 형식으로 반환한다', async () => {
    const savedState: UserLearningState = {
      ...state,
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 'finance'],
      experienceLevel: 'beginner',
    };
    const updateOnboardingMock = jest
      .fn<(dto: UpdateOnboardingDto) => Promise<UserLearningState>>()
      .mockResolvedValue(savedState);
    const usersService = {
      updateOnboarding: updateOnboardingMock,
    } as unknown as UsersService;
    const controller = new UsersController(usersService);
    const dto: UpdateOnboardingDto = {
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 'finance'],
      experienceLevel: 'beginner',
    };

    const result = await controller.updateOnboarding(dto);

    expect(updateOnboardingMock).toHaveBeenCalledTimes(1);
    expect(updateOnboardingMock).toHaveBeenCalledWith(dto);
    expect(result).toEqual({
      success: true,
      code: 'SUCCESS',
      message: '온보딩 정보를 저장했습니다.',
      data: savedState,
      timestamp: expect.any(String),
    });
  });

  it('상태 초기화를 공통 성공 응답 형식으로 반환한다', async () => {
    const resetLearningStateMock = jest
      .fn<() => Promise<UserLearningState>>()
      .mockResolvedValue(state);
    const usersService = {
      resetLearningState: resetLearningStateMock,
    } as unknown as UsersService;
    const controller = new UsersController(usersService);

    const result = await controller.resetLearningState();

    expect(resetLearningStateMock).toHaveBeenCalledTimes(1);
    expect(
      Reflect.getMetadata(
        HTTP_CODE_METADATA,
        UsersController.prototype.resetLearningState,
      ),
    ).toBe(200);
    expect(result).toEqual({
      success: true,
      code: 'SUCCESS',
      message: '사용자 학습 상태를 초기화했습니다.',
      data: state,
      timestamp: expect.any(String),
    });
  });
});
