import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, jest } from '@jest/globals';
import { PrismaService } from '../database/prisma.service.js';
import { CurrentMemberService } from '../members/current-member.service.js';
import type { UpdateOnboardingDto } from './dto/update-onboarding.dto.js';
import { UsersService } from './users.service.js';

const MEMBER_ID = '00000000-0000-4000-8000-000000000001';
const NOW = new Date('2026-07-29T00:00:00.000Z');

interface OnboardingRecord {
  id: string;
  memberId: string;
  onboardingCompleted: boolean;
  selectedSituation: string;
  selectedInterests: unknown;
  experienceLevel: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ProgressRecord {
  id: string;
  memberId: string;
  patchId: string;
  currentStep: number;
  reviewCompletedAt: Date | null;
  startedAt: Date;
  updatedAt: Date;
}

interface SelectionRecord {
  id: string;
  memberId: string;
  patchId: string;
  selectionType: string;
  choiceId: string;
  answeredAt: Date;
  updatedAt: Date;
}

interface CompletionRecord {
  id: string;
  memberId: string;
  patchId: string;
  missionCompleted: boolean;
  completedAt: Date;
  updatedAt: Date;
}

function createTestContext(options?: {
  onboarding?: OnboardingRecord | null;
  progresses?: ProgressRecord[];
  selections?: SelectionRecord[];
  completions?: CompletionRecord[];
  nodeEnv?: string;
}) {
  const member = {
    id: MEMBER_ID,
    createdAt: NOW,
    updatedAt: NOW,
  };
  const savedOnboarding: OnboardingRecord = {
    id: 'onboarding-id',
    memberId: MEMBER_ID,
    onboardingCompleted: true,
    selectedSituation: 'independence',
    selectedInterests: ['daily-life', 'finance'],
    experienceLevel: 'beginner',
    createdAt: NOW,
    updatedAt: NOW,
  };
  const getCurrentMemberMock = jest
    .fn<() => Promise<typeof member>>()
    .mockResolvedValue(member);
  const onboardingFindUniqueMock = jest
    .fn<(args: unknown) => Promise<OnboardingRecord | null>>()
    .mockResolvedValue(options?.onboarding ?? null);
  const onboardingUpsertMock = jest
    .fn<(args: unknown) => Promise<OnboardingRecord>>()
    .mockResolvedValue(savedOnboarding);
  const progressFindManyMock = jest
    .fn<(args: unknown) => Promise<ProgressRecord[]>>()
    .mockResolvedValue(options?.progresses ?? []);
  const selectionFindManyMock = jest
    .fn<(args: unknown) => Promise<SelectionRecord[]>>()
    .mockResolvedValue(options?.selections ?? []);
  const completionFindManyMock = jest
    .fn<(args: unknown) => Promise<CompletionRecord[]>>()
    .mockResolvedValue(options?.completions ?? []);
  const onboardingDeleteManyMock = jest
    .fn<(args: unknown) => Promise<{ count: number }>>()
    .mockResolvedValue({ count: 1 });
  const progressDeleteManyMock = jest
    .fn<(args: unknown) => Promise<{ count: number }>>()
    .mockResolvedValue({ count: 1 });
  const selectionDeleteManyMock = jest
    .fn<(args: unknown) => Promise<{ count: number }>>()
    .mockResolvedValue({ count: 1 });
  const completionDeleteManyMock = jest
    .fn<(args: unknown) => Promise<{ count: number }>>()
    .mockResolvedValue({ count: 1 });
  const memberDeleteMock = jest
    .fn<(args: unknown) => Promise<typeof member>>()
    .mockResolvedValue(member);
  const transactionMock = jest
    .fn<(operations: unknown[]) => Promise<unknown[]>>()
    .mockResolvedValue([
      { count: 1 },
      { count: 1 },
      { count: 1 },
      { count: 1 },
    ]);

  const prisma = {
    memberOnboarding: {
      findUnique: onboardingFindUniqueMock,
      upsert: onboardingUpsertMock,
      deleteMany: onboardingDeleteManyMock,
    },
    memberPatchProgress: {
      findMany: progressFindManyMock,
      deleteMany: progressDeleteManyMock,
    },
    memberPatchSelection: {
      findMany: selectionFindManyMock,
      deleteMany: selectionDeleteManyMock,
    },
    memberPatchCompletion: {
      findMany: completionFindManyMock,
      deleteMany: completionDeleteManyMock,
    },
    member: {
      delete: memberDeleteMock,
    },
    $transaction: transactionMock,
  } as unknown as PrismaService;
  const currentMemberService = {
    getCurrentMember: getCurrentMemberMock,
  } as unknown as CurrentMemberService;
  const configGetMock = jest
    .fn<(propertyPath: string) => string | undefined>()
    .mockReturnValue(options?.nodeEnv ?? 'development');
  const configService = {
    get: configGetMock,
  } as unknown as ConfigService;

  return {
    service: new UsersService(prisma, currentMemberService, configService),
    getCurrentMemberMock,
    configGetMock,
    onboardingFindUniqueMock,
    onboardingUpsertMock,
    onboardingDeleteManyMock,
    progressFindManyMock,
    progressDeleteManyMock,
    selectionFindManyMock,
    selectionDeleteManyMock,
    completionFindManyMock,
    completionDeleteManyMock,
    memberDeleteMock,
    transactionMock,
  };
}

describe('UsersService', () => {
  it('학습 데이터가 없으면 기본 상태를 반환한다', async () => {
    const { service, getCurrentMemberMock } = createTestContext();

    await expect(service.getLearningState()).resolves.toEqual({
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
    });
    expect(getCurrentMemberMock).toHaveBeenCalledTimes(1);
  });

  it('온보딩 기록이 있으면 저장된 온보딩 값을 반환한다', async () => {
    const onboarding: OnboardingRecord = {
      id: 'onboarding-id',
      memberId: MEMBER_ID,
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 'finance'],
      experienceLevel: 'beginner',
      createdAt: NOW,
      updatedAt: NOW,
    };
    const { service } = createTestContext({ onboarding });

    const state = await service.getLearningState();

    expect(state).toMatchObject({
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 'finance'],
      experienceLevel: 'beginner',
    });
  });

  it('패치 진행, 선택, 완료 기록을 프론트 상태 구조로 변환한다', async () => {
    const { service } = createTestContext({
      progresses: [
        {
          id: 'progress-1',
          memberId: MEMBER_ID,
          patchId: 'patch-1',
          currentStep: 3,
          reviewCompletedAt: NOW,
          startedAt: NOW,
          updatedAt: NOW,
        },
        {
          id: 'progress-2',
          memberId: MEMBER_ID,
          patchId: 'patch-2',
          currentStep: 1,
          reviewCompletedAt: null,
          startedAt: NOW,
          updatedAt: NOW,
        },
      ],
      selections: [
        {
          id: 'selection-1',
          memberId: MEMBER_ID,
          patchId: 'patch-1',
          selectionType: 'SITUATION',
          choiceId: 'choice-a',
          answeredAt: NOW,
          updatedAt: NOW,
        },
        {
          id: 'selection-2',
          memberId: MEMBER_ID,
          patchId: 'patch-1',
          selectionType: 'REVIEW',
          choiceId: 'choice-b',
          answeredAt: NOW,
          updatedAt: NOW,
        },
      ],
      completions: [
        {
          id: 'completion-1',
          memberId: MEMBER_ID,
          patchId: 'patch-1',
          missionCompleted: true,
          completedAt: NOW,
          updatedAt: NOW,
        },
        {
          id: 'completion-2',
          memberId: MEMBER_ID,
          patchId: 'patch-2',
          missionCompleted: false,
          completedAt: new Date('2026-07-30T00:00:00.000Z'),
          updatedAt: NOW,
        },
      ],
    });

    const state = await service.getLearningState();

    expect(state).toMatchObject({
      completedPatchIds: ['patch-1', 'patch-2'],
      completedMissionIds: ['patch-1'],
      reviewCompletedPatchIds: ['patch-1'],
      patchSelections: { 'patch-1': 'choice-a' },
      patchReviewSelections: { 'patch-1': 'choice-b' },
      patchProgress: { 'patch-1': 3, 'patch-2': 1 },
      patchCompletedAt: {
        'patch-1': '2026-07-29T00:00:00.000Z',
        'patch-2': '2026-07-30T00:00:00.000Z',
      },
    });
  });

  it('selectedInterests가 문자열 배열이 아니면 빈 배열로 변환한다', async () => {
    const onboarding: OnboardingRecord = {
      id: 'onboarding-id',
      memberId: MEMBER_ID,
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 1],
      experienceLevel: 'beginner',
      createdAt: NOW,
      updatedAt: NOW,
    };
    const { service } = createTestContext({ onboarding });

    const state = await service.getLearningState();

    expect(state.selectedInterests).toEqual([]);
  });

  it('상태 필드별 정렬 기준을 고정한다', async () => {
    const {
      service,
      progressFindManyMock,
      selectionFindManyMock,
      completionFindManyMock,
    } = createTestContext({
      progresses: [
        {
          id: 'progress-2',
          memberId: MEMBER_ID,
          patchId: 'patch-b',
          currentStep: 2,
          reviewCompletedAt: new Date('2026-07-30T00:00:00.000Z'),
          startedAt: NOW,
          updatedAt: NOW,
        },
        {
          id: 'progress-1',
          memberId: MEMBER_ID,
          patchId: 'patch-a',
          currentStep: 3,
          reviewCompletedAt: NOW,
          startedAt: NOW,
          updatedAt: NOW,
        },
      ],
    });

    const result = await service.getLearningState();

    expect(result.reviewCompletedPatchIds).toEqual(['patch-a', 'patch-b']);
    expect(progressFindManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
      orderBy: [{ patchId: 'asc' }, { id: 'asc' }],
    });
    expect(selectionFindManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
      orderBy: [{ patchId: 'asc' }, { selectionType: 'asc' }, { id: 'asc' }],
    });
    expect(completionFindManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
      orderBy: [{ completedAt: 'asc' }, { patchId: 'asc' }],
    });
  });

  it('온보딩 저장 시 MemberOnboarding upsert를 호출한다', async () => {
    const dto: UpdateOnboardingDto = {
      selectedSituation: 'independence',
      selectedInterests: ['daily-life', 'finance'],
      experienceLevel: 'beginner',
    };
    const { service, onboardingUpsertMock } = createTestContext();

    await service.updateOnboarding(dto);

    expect(onboardingUpsertMock).toHaveBeenCalledTimes(1);
    expect(onboardingUpsertMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
      create: {
        memberId: MEMBER_ID,
        onboardingCompleted: true,
        ...dto,
      },
      update: {
        onboardingCompleted: true,
        ...dto,
      },
    });
  });

  it('온보딩 저장 후 전체 학습 상태를 반환한다', async () => {
    const onboarding: OnboardingRecord = {
      id: 'onboarding-id',
      memberId: MEMBER_ID,
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life'],
      experienceLevel: 'beginner',
      createdAt: NOW,
      updatedAt: NOW,
    };
    const dto: UpdateOnboardingDto = {
      selectedSituation: 'independence',
      selectedInterests: ['daily-life'],
      experienceLevel: 'beginner',
    };
    const { service, onboardingFindUniqueMock } = createTestContext({
      onboarding,
    });

    const state = await service.updateOnboarding(dto);

    expect(onboardingFindUniqueMock).toHaveBeenCalledTimes(1);
    expect(state).toEqual({
      onboardingCompleted: true,
      selectedSituation: 'independence',
      selectedInterests: ['daily-life'],
      experienceLevel: 'beginner',
      completedPatchIds: [],
      completedMissionIds: [],
      reviewCompletedPatchIds: [],
      patchSelections: {},
      patchReviewSelections: {},
      patchProgress: {},
      patchCompletedAt: {},
    });
  });

  it('development 환경에서 회원의 학습 데이터만 transaction으로 삭제한다', async () => {
    const {
      service,
      transactionMock,
      onboardingDeleteManyMock,
      progressDeleteManyMock,
      selectionDeleteManyMock,
      completionDeleteManyMock,
      memberDeleteMock,
    } = createTestContext({ nodeEnv: 'development' });

    const result = await service.resetLearningState();

    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(onboardingDeleteManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
    });
    expect(progressDeleteManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
    });
    expect(selectionDeleteManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
    });
    expect(completionDeleteManyMock).toHaveBeenCalledWith({
      where: { memberId: MEMBER_ID },
    });
    expect(memberDeleteMock).not.toHaveBeenCalled();
    expect(result).toEqual({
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
    });
  });

  it('production 환경에서는 학습 상태 초기화를 거절한다', async () => {
    const { service, transactionMock, getCurrentMemberMock } =
      createTestContext({
        nodeEnv: 'production',
      });

    const error = await service
      .resetLearningState()
      .catch((caughtError: unknown) => caughtError);

    expect(error).toBeInstanceOf(ForbiddenException);
    expect((error as ForbiddenException).getResponse()).toEqual({
      code: 'STATE_RESET_NOT_ALLOWED',
      message: '운영 환경에서는 학습 상태를 초기화할 수 없습니다.',
    });
    expect(getCurrentMemberMock).not.toHaveBeenCalled();
    expect(transactionMock).not.toHaveBeenCalled();
  });
});
