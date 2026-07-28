import { BadRequestException, ConflictException } from '@nestjs/common';
import { describe, expect, it, jest } from '@jest/globals';
import { PrismaService } from '../database/prisma.service.js';
import { CurrentMemberService } from '../members/current-member.service.js';
import type { UserLearningState } from '../users/dto/user-learning-state.dto.js';
import { UsersService } from '../users/users.service.js';
import { PATCH_SELECTION_TYPE } from './constants/patch-selection-type.js';
import { PatchesService } from './patches.service.js';

const MEMBER_ID = '00000000-0000-4000-8000-000000000001';
const PATCH_ID = 'laundry-basics';
const FIRST_REVIEW_COMPLETED_AT = new Date('2026-07-29T00:00:00.000Z');
const FIRST_COMPLETED_AT = new Date('2026-07-30T00:00:00.000Z');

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

interface ProgressRecord {
  id: string;
  memberId: string;
  patchId: string;
  currentStep: number;
  reviewCompletedAt: Date | null;
  startedAt: Date;
  updatedAt: Date;
}

function createTestContext(options?: {
  reviewSelectionExists?: boolean;
  progress?: ProgressRecord | null;
}) {
  const member = {
    id: MEMBER_ID,
    createdAt: FIRST_REVIEW_COMPLETED_AT,
    updatedAt: FIRST_REVIEW_COMPLETED_AT,
  };
  const reviewSelection =
    options?.reviewSelectionExists === false
      ? null
      : {
          id: 'selection-id',
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
          selectionType: PATCH_SELECTION_TYPE.REVIEW,
          choiceId: 'review-choice-1',
          answeredAt: FIRST_REVIEW_COMPLETED_AT,
          updatedAt: FIRST_REVIEW_COMPLETED_AT,
        };
  const defaultProgress: ProgressRecord = {
    id: 'progress-id',
    memberId: MEMBER_ID,
    patchId: PATCH_ID,
    currentStep: 3,
    reviewCompletedAt: FIRST_REVIEW_COMPLETED_AT,
    startedAt: FIRST_REVIEW_COMPLETED_AT,
    updatedAt: FIRST_REVIEW_COMPLETED_AT,
  };
  const progress =
    options != null && 'progress' in options
      ? options.progress
      : defaultProgress;
  const completion = {
    id: 'completion-id',
    memberId: MEMBER_ID,
    patchId: PATCH_ID,
    missionCompleted: true,
    completedAt: FIRST_COMPLETED_AT,
    updatedAt: FIRST_COMPLETED_AT,
  };

  const getCurrentMemberMock = jest
    .fn<() => Promise<typeof member>>()
    .mockResolvedValue(member);
  const getLearningStateByMemberIdMock = jest
    .fn<(memberId: string) => Promise<UserLearningState>>()
    .mockResolvedValue(state);
  const selectionUpsertMock = jest
    .fn<(args: unknown) => Promise<typeof reviewSelection>>()
    .mockResolvedValue(reviewSelection);
  const selectionFindUniqueMock = jest
    .fn<(args: unknown) => Promise<typeof reviewSelection>>()
    .mockResolvedValue(reviewSelection);
  const progressUpsertMock = jest
    .fn<(args: unknown) => Promise<ProgressRecord>>()
    .mockResolvedValue(defaultProgress);
  const progressFindUniqueMock = jest
    .fn<(args: unknown) => Promise<ProgressRecord | null>>()
    .mockResolvedValue(progress ?? null);
  const progressUpdateMock = jest
    .fn<(args: unknown) => Promise<ProgressRecord>>()
    .mockResolvedValue(defaultProgress);
  const completionUpsertMock = jest
    .fn<(args: unknown) => Promise<typeof completion>>()
    .mockResolvedValue(completion);

  const transactionClient = {
    memberPatchSelection: {
      findUnique: selectionFindUniqueMock,
    },
    memberPatchProgress: {
      findUnique: progressFindUniqueMock,
      upsert: progressUpsertMock,
      update: progressUpdateMock,
    },
    memberPatchCompletion: {
      upsert: completionUpsertMock,
    },
  } as unknown as PrismaService;
  const transactionMock = jest
    .fn<
      (
        callback: (transaction: PrismaService) => Promise<unknown>,
      ) => Promise<unknown>
    >()
    .mockImplementation(async (callback) => callback(transactionClient));
  const prisma = {
    memberPatchSelection: {
      upsert: selectionUpsertMock,
    },
    memberPatchProgress: {
      upsert: progressUpsertMock,
    },
    $transaction: transactionMock,
  } as unknown as PrismaService;
  const currentMemberService = {
    getCurrentMember: getCurrentMemberMock,
  } as unknown as CurrentMemberService;
  const usersService = {
    getLearningStateByMemberId: getLearningStateByMemberIdMock,
  } as unknown as UsersService;

  return {
    service: new PatchesService(prisma, currentMemberService, usersService),
    selectionUpsertMock,
    selectionFindUniqueMock,
    progressUpsertMock,
    progressFindUniqueMock,
    progressUpdateMock,
    completionUpsertMock,
    transactionMock,
    getLearningStateByMemberIdMock,
  };
}

describe('PatchesService', () => {
  it('상황 판단 선택을 SITUATION 타입으로 upsert한다', async () => {
    const { service, selectionUpsertMock } = createTestContext();

    await service.saveSituationSelection(PATCH_ID, { choiceId: 'choice-1' });

    expect(selectionUpsertMock).toHaveBeenCalledWith({
      where: {
        memberId_patchId_selectionType: {
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
          selectionType: PATCH_SELECTION_TYPE.SITUATION,
        },
      },
      create: {
        memberId: MEMBER_ID,
        patchId: PATCH_ID,
        selectionType: PATCH_SELECTION_TYPE.SITUATION,
        choiceId: 'choice-1',
        answeredAt: expect.any(Date),
      },
      update: {
        choiceId: 'choice-1',
        answeredAt: expect.any(Date),
      },
    });
  });

  it('같은 상황 판단 선택을 다시 저장해도 upsert를 사용한다', async () => {
    const { service, selectionUpsertMock } = createTestContext();

    await service.saveSituationSelection(PATCH_ID, { choiceId: 'choice-1' });
    await service.saveSituationSelection(PATCH_ID, { choiceId: 'choice-2' });

    expect(selectionUpsertMock).toHaveBeenCalledTimes(2);
    expect(selectionUpsertMock.mock.calls[1]?.[0]).toMatchObject({
      update: {
        choiceId: 'choice-2',
      },
    });
  });

  it('최종 확인 선택을 REVIEW 타입으로 upsert한다', async () => {
    const { service, selectionUpsertMock } = createTestContext();

    await service.saveReviewSelection(PATCH_ID, {
      choiceId: 'review-choice-1',
    });

    expect(selectionUpsertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          memberId_patchId_selectionType: {
            memberId: MEMBER_ID,
            patchId: PATCH_ID,
            selectionType: PATCH_SELECTION_TYPE.REVIEW,
          },
        },
      }),
    );
  });

  it.each([1, 2, 3])('진행 단계 %i을 저장할 수 있다', async (step) => {
    const { service, progressUpsertMock } = createTestContext();

    await service.saveProgress(PATCH_ID, { step });

    expect(progressUpsertMock).toHaveBeenCalledWith({
      where: {
        memberId_patchId: {
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
        },
      },
      create: {
        memberId: MEMBER_ID,
        patchId: PATCH_ID,
        currentStep: step,
      },
      update: {
        currentStep: step,
      },
    });
  });

  it('최종 확인 선택이 없으면 review-complete가 409 예외를 던진다', async () => {
    const { service, progressUpsertMock } = createTestContext({
      reviewSelectionExists: false,
    });

    const error = await service
      .completeReview(PATCH_ID)
      .catch((caughtError: unknown) => caughtError);

    expect(error).toBeInstanceOf(ConflictException);
    expect((error as ConflictException).getResponse()).toEqual({
      code: 'REVIEW_SELECTION_REQUIRED',
      message: '최종 확인 선택을 먼저 저장해야 합니다.',
    });
    expect(progressUpsertMock).not.toHaveBeenCalled();
  });

  it('review-complete가 최초 reviewCompletedAt을 기록한다', async () => {
    const { service, progressUpsertMock, transactionMock } = createTestContext({
      progress: null,
    });

    await service.completeReview(PATCH_ID);

    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(progressUpsertMock).toHaveBeenCalledWith({
      where: {
        memberId_patchId: {
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
        },
      },
      create: {
        memberId: MEMBER_ID,
        patchId: PATCH_ID,
        currentStep: 3,
        reviewCompletedAt: expect.any(Date),
      },
      update: {
        currentStep: 3,
        reviewCompletedAt: expect.any(Date),
      },
    });
  });

  it('review-complete를 다시 호출해도 기존 reviewCompletedAt을 유지한다', async () => {
    const { service, progressUpsertMock } = createTestContext();

    await service.completeReview(PATCH_ID);
    await service.completeReview(PATCH_ID);

    expect(progressUpsertMock).toHaveBeenCalledTimes(2);
    for (const [argumentsValue] of progressUpsertMock.mock.calls) {
      expect(argumentsValue).toMatchObject({
        update: {
          reviewCompletedAt: FIRST_REVIEW_COMPLETED_AT,
        },
      });
    }
  });

  it('review 완료가 없으면 complete가 409 예외를 던진다', async () => {
    const { service, completionUpsertMock } = createTestContext({
      progress: {
        id: 'progress-id',
        memberId: MEMBER_ID,
        patchId: PATCH_ID,
        currentStep: 2,
        reviewCompletedAt: null,
        startedAt: FIRST_REVIEW_COMPLETED_AT,
        updatedAt: FIRST_REVIEW_COMPLETED_AT,
      },
    });

    const error = await service
      .completePatch(PATCH_ID)
      .catch((caughtError: unknown) => caughtError);

    expect(error).toBeInstanceOf(ConflictException);
    expect((error as ConflictException).getResponse()).toEqual({
      code: 'REVIEW_COMPLETION_REQUIRED',
      message: '최종 확인을 완료한 뒤 패치를 완료할 수 있습니다.',
    });
    expect(completionUpsertMock).not.toHaveBeenCalled();
  });

  it('complete가 transaction으로 progress와 completion을 처리한다', async () => {
    const {
      service,
      transactionMock,
      progressUpdateMock,
      completionUpsertMock,
    } = createTestContext();

    await service.completePatch(PATCH_ID);

    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(progressUpdateMock).toHaveBeenCalledWith({
      where: {
        memberId_patchId: {
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
        },
      },
      data: {
        currentStep: 3,
      },
    });
    expect(completionUpsertMock).toHaveBeenCalledWith({
      where: {
        memberId_patchId: {
          memberId: MEMBER_ID,
          patchId: PATCH_ID,
        },
      },
      create: {
        memberId: MEMBER_ID,
        patchId: PATCH_ID,
        missionCompleted: true,
      },
      update: {
        missionCompleted: true,
      },
    });
  });

  it('complete를 반복 호출해도 최초 completedAt을 유지한다', async () => {
    const { service, completionUpsertMock } = createTestContext();

    await service.completePatch(PATCH_ID);
    await service.completePatch(PATCH_ID);

    expect(completionUpsertMock).toHaveBeenCalledTimes(2);
    for (const [argumentsValue] of completionUpsertMock.mock.calls) {
      expect(argumentsValue).toMatchObject({
        update: {
          missionCompleted: true,
        },
      });
      expect(
        (argumentsValue as { update: Record<string, unknown> }).update,
      ).not.toHaveProperty('completedAt');
    }
  });

  it('모든 변경 후 전체 학습 상태 조회 메서드를 호출한다', async () => {
    const { service, getLearningStateByMemberIdMock } = createTestContext();

    await service.saveSituationSelection(PATCH_ID, { choiceId: 'choice-1' });
    await service.saveReviewSelection(PATCH_ID, {
      choiceId: 'review-choice-1',
    });
    await service.saveProgress(PATCH_ID, { step: 2 });
    await service.completeReview(PATCH_ID);
    await service.completePatch(PATCH_ID);

    expect(getLearningStateByMemberIdMock).toHaveBeenCalledTimes(5);
    expect(getLearningStateByMemberIdMock).toHaveBeenCalledWith(MEMBER_ID);
  });

  it('지원하지 않는 patchId를 INVALID_PATCH_ID로 거절한다', async () => {
    const { service } = createTestContext();

    const error = await service
      .saveProgress('unknown-patch', { step: 1 })
      .catch((caughtError: unknown) => caughtError);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toEqual({
      code: 'INVALID_PATCH_ID',
      message: '지원하지 않는 패치입니다.',
    });
  });
});
