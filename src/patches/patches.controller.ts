import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto.js';
import {
  createSuccessResponse,
  type ApiResponse,
} from '../common/responses/api-response.js';
import {
  UserLearningStateResponseDto,
  type UserLearningState,
} from '../users/dto/user-learning-state.dto.js';
import { PATCH_IDS } from './constants/patch-ids.js';
import { PatchIdParamDto } from './dto/patch-id-param.dto.js';
import { SavePatchProgressDto } from './dto/save-patch-progress.dto.js';
import { SavePatchSelectionDto } from './dto/save-patch-selection.dto.js';
import { PatchesService } from './patches.service.js';

const PATCH_ID_PARAM = {
  name: 'patchId',
  enum: PATCH_IDS,
  description: '지원하는 패치 ID',
} as const;

@ApiTags('Patches')
@Controller('patches')
export class PatchesController {
  constructor(private readonly patchesService: PatchesService) {}

  @Post(':patchId/selection')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '상황 판단 선택 저장',
    description:
      '선택을 저장한 후 현재 사용자의 전체 학습 상태를 반환합니다.',
  })
  @ApiParam(PATCH_ID_PARAM)
  @ApiOkResponse({ type: UserLearningStateResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  async saveSituationSelection(
    @Param() params: PatchIdParamDto,
    @Body() dto: SavePatchSelectionDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.patchesService.saveSituationSelection(
      params.patchId,
      dto,
    );
    return createSuccessResponse(state, '패치 선택을 저장했습니다.');
  }

  @Post(':patchId/review-selection')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '최종 확인 선택 저장',
    description:
      '정답 여부는 프론트 정적 콘텐츠에서 판단합니다. 선택 저장만으로 최종 확인이 완료되지는 않습니다.',
  })
  @ApiParam(PATCH_ID_PARAM)
  @ApiOkResponse({ type: UserLearningStateResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  async saveReviewSelection(
    @Param() params: PatchIdParamDto,
    @Body() dto: SavePatchSelectionDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.patchesService.saveReviewSelection(
      params.patchId,
      dto,
    );
    return createSuccessResponse(state, '최종 확인 선택을 저장했습니다.');
  }

  @Patch(':patchId/progress')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '패치 진행 단계 저장',
    description:
      '1~3단계를 저장한 후 현재 사용자의 전체 학습 상태를 반환하며, 이전 단계로의 이동도 허용합니다.',
  })
  @ApiParam(PATCH_ID_PARAM)
  @ApiOkResponse({ type: UserLearningStateResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  async saveProgress(
    @Param() params: PatchIdParamDto,
    @Body() dto: SavePatchProgressDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.patchesService.saveProgress(params.patchId, dto);
    return createSuccessResponse(state, '패치 진행 단계를 저장했습니다.');
  }

  @Post(':patchId/review-complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '최종 확인 완료 저장',
    description:
      'REVIEW 선택이 먼저 저장되어 있어야 하며, 최초 완료 시각을 유지합니다. 처리 후 전체 학습 상태를 반환합니다.',
  })
  @ApiParam(PATCH_ID_PARAM)
  @ApiOkResponse({ type: UserLearningStateResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({
    description: '최종 확인 선택이 아직 저장되지 않았습니다.',
    type: ApiErrorResponseDto,
  })
  async completeReview(
    @Param() params: PatchIdParamDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.patchesService.completeReview(params.patchId);
    return createSuccessResponse(state, '최종 확인 완료를 저장했습니다.');
  }

  @Post(':patchId/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '패치 및 미션 완료 저장',
    description:
      '최종 확인이 먼저 완료되어 있어야 하며, 최초 패치 완료 시각을 유지합니다. 처리 후 전체 학습 상태를 반환합니다.',
  })
  @ApiParam(PATCH_ID_PARAM)
  @ApiOkResponse({ type: UserLearningStateResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({
    description: '최종 확인 완료 기록이 없습니다.',
    type: ApiErrorResponseDto,
  })
  async completePatch(
    @Param() params: PatchIdParamDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.patchesService.completePatch(params.patchId);
    return createSuccessResponse(state, '패치 완료를 저장했습니다.');
  }
}
