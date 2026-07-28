import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { CurrentMemberService } from '../members/current-member.service.js';
import type { UserLearningState } from '../users/dto/user-learning-state.dto.js';
import { UsersService } from '../users/users.service.js';
import { isPatchId, type PatchId } from './constants/patch-ids.js';
import {
  PATCH_SELECTION_TYPE,
  type PatchSelectionType,
} from './constants/patch-selection-type.js';
import type { SavePatchProgressDto } from './dto/save-patch-progress.dto.js';
import type { SavePatchSelectionDto } from './dto/save-patch-selection.dto.js';

@Injectable()
export class PatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly currentMemberService: CurrentMemberService,
    private readonly usersService: UsersService,
  ) {}

  async saveSituationSelection(
    patchId: string,
    dto: SavePatchSelectionDto,
  ): Promise<UserLearningState> {
    return this.saveSelection(
      this.resolvePatchId(patchId),
      PATCH_SELECTION_TYPE.SITUATION,
      dto,
    );
  }

  async saveReviewSelection(
    patchId: string,
    dto: SavePatchSelectionDto,
  ): Promise<UserLearningState> {
    return this.saveSelection(
      this.resolvePatchId(patchId),
      PATCH_SELECTION_TYPE.REVIEW,
      dto,
    );
  }

  async saveProgress(
    patchIdValue: string,
    dto: SavePatchProgressDto,
  ): Promise<UserLearningState> {
    const patchId = this.resolvePatchId(patchIdValue);
    const member = await this.currentMemberService.getCurrentMember();

    await this.prisma.memberPatchProgress.upsert({
      where: {
        memberId_patchId: {
          memberId: member.id,
          patchId,
        },
      },
      create: {
        memberId: member.id,
        patchId,
        currentStep: dto.step,
      },
      update: {
        currentStep: dto.step,
      },
    });

    return this.usersService.getLearningStateByMemberId(member.id);
  }

  async completeReview(patchIdValue: string): Promise<UserLearningState> {
    const patchId = this.resolvePatchId(patchIdValue);
    const member = await this.currentMemberService.getCurrentMember();

    await this.prisma.$transaction(async (transaction) => {
      const reviewSelection = await transaction.memberPatchSelection.findUnique(
        {
          where: {
            memberId_patchId_selectionType: {
              memberId: member.id,
              patchId,
              selectionType: PATCH_SELECTION_TYPE.REVIEW,
            },
          },
        },
      );

      if (reviewSelection === null) {
        throw new ConflictException({
          code: 'REVIEW_SELECTION_REQUIRED',
          message: '최종 확인 선택을 먼저 저장해야 합니다.',
        });
      }

      const progress = await transaction.memberPatchProgress.findUnique({
        where: {
          memberId_patchId: {
            memberId: member.id,
            patchId,
          },
        },
      });
      const reviewCompletedAt = progress?.reviewCompletedAt ?? new Date();

      await transaction.memberPatchProgress.upsert({
        where: {
          memberId_patchId: {
            memberId: member.id,
            patchId,
          },
        },
        create: {
          memberId: member.id,
          patchId,
          currentStep: 3,
          reviewCompletedAt,
        },
        update: {
          currentStep: 3,
          reviewCompletedAt,
        },
      });
    });

    return this.usersService.getLearningStateByMemberId(member.id);
  }

  async completePatch(patchIdValue: string): Promise<UserLearningState> {
    const patchId = this.resolvePatchId(patchIdValue);
    const member = await this.currentMemberService.getCurrentMember();

    await this.prisma.$transaction(async (transaction) => {
      const progress = await transaction.memberPatchProgress.findUnique({
        where: {
          memberId_patchId: {
            memberId: member.id,
            patchId,
          },
        },
      });

      if (progress?.reviewCompletedAt == null) {
        throw new ConflictException({
          code: 'REVIEW_COMPLETION_REQUIRED',
          message: '최종 확인을 완료한 뒤 패치를 완료할 수 있습니다.',
        });
      }

      await transaction.memberPatchProgress.update({
        where: {
          memberId_patchId: {
            memberId: member.id,
            patchId,
          },
        },
        data: {
          currentStep: 3,
        },
      });

      await transaction.memberPatchCompletion.upsert({
        where: {
          memberId_patchId: {
            memberId: member.id,
            patchId,
          },
        },
        create: {
          memberId: member.id,
          patchId,
          missionCompleted: true,
        },
        update: {
          missionCompleted: true,
        },
      });
    });

    return this.usersService.getLearningStateByMemberId(member.id);
  }

  private async saveSelection(
    patchId: PatchId,
    selectionType: PatchSelectionType,
    dto: SavePatchSelectionDto,
  ): Promise<UserLearningState> {
    const member = await this.currentMemberService.getCurrentMember();
    const answeredAt = new Date();

    await this.prisma.memberPatchSelection.upsert({
      where: {
        memberId_patchId_selectionType: {
          memberId: member.id,
          patchId,
          selectionType,
        },
      },
      create: {
        memberId: member.id,
        patchId,
        selectionType,
        choiceId: dto.choiceId,
        answeredAt,
      },
      update: {
        choiceId: dto.choiceId,
        answeredAt,
      },
    });

    return this.usersService.getLearningStateByMemberId(member.id);
  }

  private resolvePatchId(patchId: string): PatchId {
    if (!isPatchId(patchId)) {
      throw new BadRequestException({
        code: 'INVALID_PATCH_ID',
        message: '지원하지 않는 패치입니다.',
      });
    }

    return patchId;
  }
}
