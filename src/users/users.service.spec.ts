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

  const prisma = {
    memberOnboarding: {
      findUnique: onboardingFindUniqueMock,
      upsert: onboardingUpsertMock,
    },
    memberPatchProgress: {
      findMany: progressFindManyMock,
    },
    memberPatchSelection: {
      findMany: selectionFindManyMock,
    },
    memberPatchCompletion: {
      findMany: completionFindManyMock,
    },
  } as unknown as PrismaService;
  const currentMemberService = {
    getCurrentMember: getCurrentMemberMock,
  } as unknown as CurrentMemberService;

  return {
    service: new UsersService(prisma, currentMemberService),
    getCurrentMemberMock,
    onboardingFindUniqueMock,
    onboardingUpsertMock,
    progressFindManyMock,
    selectionFindManyMock,
    completionFindManyMock,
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
});
