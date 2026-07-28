import { Controller, Get } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

import {
  ApiSuccessResponse,
  createSuccessResponse,
} from '../common/response/api-response';

import { HealthService, HealthStatus } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: '서버 및 데이터베이스 상태 확인',
  })
  async getHealth(): Promise<ApiSuccessResponse<HealthStatus>> {
    const status = await this.healthService.check();

    return createSuccessResponse(status, '서버가 정상적으로 실행 중입니다.');
  }
}
