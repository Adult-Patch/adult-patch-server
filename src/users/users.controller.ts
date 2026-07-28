import { Body, Controller, Get, Patch } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto.js';
import {
  createSuccessResponse,
  type ApiResponse,
} from '../common/responses/api-response.js';
import { UpdateOnboardingDto } from './dto/update-onboarding.dto.js';
import {
  UserLearningStateResponseDto,
  type UserLearningState,
} from './dto/user-learning-state.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@Controller('users/me')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('state')
  @ApiOperation({
    summary: '현재 사용자의 전체 학습 상태 조회',
    description:
      'JWT 인증 도입 전 개발용 DEV_MEMBER_ID 회원을 현재 사용자로 사용합니다.',
  })
  @ApiOkResponse({
    description: '사용자 학습 상태를 조회했습니다.',
    type: UserLearningStateResponseDto,
  })
  async getLearningState(): Promise<ApiResponse<UserLearningState>> {
    const state = await this.usersService.getLearningState();
    return createSuccessResponse(state, '사용자 학습 상태를 조회했습니다.');
  }

  @Patch('onboarding')
  @ApiOperation({
    summary: '현재 사용자의 온보딩 정보 저장',
    description:
      'JWT 인증 도입 전 개발용 DEV_MEMBER_ID 회원을 현재 사용자로 사용합니다.',
  })
  @ApiOkResponse({
    description: '온보딩 정보를 저장했습니다.',
    type: UserLearningStateResponseDto,
  })
  @ApiBadRequestResponse({
    description: '요청 본문 검증에 실패했습니다.',
    type: ApiErrorResponseDto,
  })
  async updateOnboarding(
    @Body() dto: UpdateOnboardingDto,
  ): Promise<ApiResponse<UserLearningState>> {
    const state = await this.usersService.updateOnboarding(dto);
    return createSuccessResponse(state, '온보딩 정보를 저장했습니다.');
  }
}
