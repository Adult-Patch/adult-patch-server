import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service.js';
import { CurrentMemberService } from '../members/current-member.service.js';
import type { UpdateOnboardingDto } from './dto/update-onboarding.dto.js';
import type { UserLearningState } from './dto/user-learning-state.dto.js';

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === 'string')
  );
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly currentMemberService: CurrentMemberService,
    private readonly configService: ConfigService,
  ) {}

  async getLearningState(): Promise<UserLearningState> {
    const member = await this.currentMemberService.getCurrentMember();
    return this.getLearningStateByMemberId(member.id);
  }

  async getLearningStateByMemberId(
    memberId: string,
  ): Promise<UserLearningState> {
    const [onboarding, progresses, selections, completions] = await Promise.all(
      [
        this.prisma.memberOnboarding.findUnique({
          where: { memberId },
        }),
        this.prisma.memberPatchProgress.findMany({
          where: { memberId },
          orderBy: [{ patchId: 'asc' }, { id: 'asc' }],
        }),
        this.prisma.memberPatchSelection.findMany({
          where: { memberId },
          orderBy: [
            { patchId: 'asc' },
            { selectionType: 'asc' },
            { id: 'asc' },
          ],
        }),
        this.prisma.memberPatchCompletion.findMany({
          where: { memberId },
          orderBy: [{ completedAt: 'asc' }, { patchId: 'asc' }],
        }),
      ],
    );

    const patchSelections: Record<string, string> = {};
    const patchReviewSelections: Record<string, string> = {};
    const patchProgress: Record<string, number> = {};
    const patchCompletedAt: Record<string, string> = {};

    for (const progress of progresses) {
      patchProgress[progress.patchId] = progress.currentStep;
    }

    for (const selection of selections) {
      if (selection.selectionType === 'SITUATION') {
        patchSelections[selection.patchId] = selection.choiceId;
      }

      if (selection.selectionType === 'REVIEW') {
        patchReviewSelections[selection.patchId] = selection.choiceId;
      }
    }

    for (const completion of [...completions].sort((left, right) =>
      left.patchId.localeCompare(right.patchId),
    )) {
      patchCompletedAt[completion.patchId] =
        completion.completedAt.toISOString();
    }

    return {
      onboardingCompleted: onboarding?.onboardingCompleted ?? false,
      selectedSituation: onboarding?.selectedSituation ?? '',
      selectedInterests: isStringArray(onboarding?.selectedInterests)
        ? onboarding.selectedInterests
        : [],
      experienceLevel: onboarding?.experienceLevel ?? '',
      completedPatchIds: completions.map((completion) => completion.patchId),
      completedMissionIds: completions
        .filter((completion) => completion.missionCompleted)
        .map((completion) => completion.patchId),
      reviewCompletedPatchIds: progresses
        .filter((progress) => progress.reviewCompletedAt !== null)
        .sort((left, right) => {
          const dateDifference =
            (left.reviewCompletedAt?.getTime() ?? 0) -
            (right.reviewCompletedAt?.getTime() ?? 0);
          return dateDifference || left.patchId.localeCompare(right.patchId);
        })
        .map((progress) => progress.patchId),
      patchSelections,
      patchReviewSelections,
      patchProgress,
      patchCompletedAt,
    };
  }

  async updateOnboarding(dto: UpdateOnboardingDto): Promise<UserLearningState> {
    const member = await this.currentMemberService.getCurrentMember();

    await this.prisma.memberOnboarding.upsert({
      where: { memberId: member.id },
      create: {
        memberId: member.id,
        onboardingCompleted: true,
        selectedSituation: dto.selectedSituation,
        selectedInterests: dto.selectedInterests,
        experienceLevel: dto.experienceLevel,
      },
      update: {
        onboardingCompleted: true,
        selectedSituation: dto.selectedSituation,
        selectedInterests: dto.selectedInterests,
        experienceLevel: dto.experienceLevel,
      },
    });

    return this.getLearningStateByMemberId(member.id);
  }

  async resetLearningState(): Promise<UserLearningState> {
    if (this.configService.get<string>('NODE_ENV') === 'production') {
      throw new ForbiddenException({
        code: 'STATE_RESET_NOT_ALLOWED',
        message: '운영 환경에서는 학습 상태를 초기화할 수 없습니다.',
      });
    }

    const member = await this.currentMemberService.getCurrentMember();

    await this.prisma.$transaction([
      this.prisma.memberOnboarding.deleteMany({
        where: { memberId: member.id },
      }),
      this.prisma.memberPatchProgress.deleteMany({
        where: { memberId: member.id },
      }),
      this.prisma.memberPatchSelection.deleteMany({
        where: { memberId: member.id },
      }),
      this.prisma.memberPatchCompletion.deleteMany({
        where: { memberId: member.id },
      }),
    ]);

    return this.getLearningStateByMemberId(member.id);
  }
}
