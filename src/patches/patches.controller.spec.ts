import { HTTP_CODE_METADATA } from '@nestjs/common/constants';
import { describe, expect, it, jest } from '@jest/globals';
import type { UserLearningState } from '../users/dto/user-learning-state.dto.js';
import type { PatchIdParamDto } from './dto/patch-id-param.dto.js';
import { PatchesController } from './patches.controller.js';
import { PatchesService } from './patches.service.js';

const params: PatchIdParamDto = {
  patchId: 'laundry-basics',
};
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

function createTestContext() {
  const saveSituationSelectionMock = jest
    .fn<() => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const saveReviewSelectionMock = jest
    .fn<() => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const saveProgressMock = jest
    .fn<() => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const completeReviewMock = jest
    .fn<() => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const completePatchMock = jest
    .fn<() => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const patchesService = {
    saveSituationSelection: saveSituationSelectionMock,
    saveReviewSelection: saveReviewSelectionMock,
    saveProgress: saveProgressMock,
    completeReview: completeReviewMock,
    completePatch: completePatchMock,
  } as unknown as PatchesService;

  return {
    controller: new PatchesController(patchesService),
    saveSituationSelectionMock,
    saveReviewSelectionMock,
    saveProgressMock,
    completeReviewMock,
    completePatchMock,
  };
}

describe('PatchesController', () => {
  it('상황 판단 선택 저장을 공통 성공 응답으로 반환한다', async () => {
    const { controller, saveSituationSelectionMock } = createTestContext();

    const result = await controller.saveSituationSelection(params, {
      choiceId: 'choice-1',
    });

    expect(saveSituationSelectionMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      code: 'SUCCESS',
      message: '패치 선택을 저장했습니다.',
      data: state,
    });
  });

  it('최종 확인 선택 저장을 공통 성공 응답으로 반환한다', async () => {
    const { controller, saveReviewSelectionMock } = createTestContext();

    const result = await controller.saveReviewSelection(params, {
      choiceId: 'review-choice-1',
    });

    expect(saveReviewSelectionMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      code: 'SUCCESS',
      message: '최종 확인 선택을 저장했습니다.',
      data: state,
    });
  });

  it('진행 단계 저장을 공통 성공 응답으로 반환한다', async () => {
    const { controller, saveProgressMock } = createTestContext();

    const result = await controller.saveProgress(params, { step: 2 });

    expect(saveProgressMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      code: 'SUCCESS',
      message: '패치 진행 단계를 저장했습니다.',
      data: state,
    });
  });

  it('최종 확인 완료를 공통 성공 응답으로 반환한다', async () => {
    const { controller, completeReviewMock } = createTestContext();

    const result = await controller.completeReview(params);

    expect(completeReviewMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      code: 'SUCCESS',
      message: '최종 확인 완료를 저장했습니다.',
      data: state,
    });
  });

  it('패치 완료를 공통 성공 응답으로 반환한다', async () => {
    const { controller, completePatchMock } = createTestContext();

    const result = await controller.completePatch(params);

    expect(completePatchMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      success: true,
      code: 'SUCCESS',
      message: '패치 완료를 저장했습니다.',
      data: state,
    });
  });

  it('모든 변경 API의 성공 상태가 HTTP 200으로 선언되어 있다', () => {
    const methods = [
      PatchesController.prototype.saveSituationSelection,
      PatchesController.prototype.saveReviewSelection,
      PatchesController.prototype.saveProgress,
      PatchesController.prototype.completeReview,
      PatchesController.prototype.completePatch,
    ];

    for (const method of methods) {
      expect(Reflect.getMetadata(HTTP_CODE_METADATA, method)).toBe(200);
    }
  });
});
