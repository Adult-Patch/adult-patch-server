import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  createSuccessResponse,
  type ApiResponse,
} from '../common/responses/api-response.js';
import {
  HealthErrorResponseDto,
  HealthResponseDto,
} from './dto/health-response.dto.js';
import { HealthService, type HealthStatus } from './health.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: '서버와 데이터베이스 상태 확인' })
  @ApiOkResponse({
    description: '서버와 데이터베이스가 정상 상태입니다.',
    type: HealthResponseDto,
  })
  @ApiServiceUnavailableResponse({
    description: '데이터베이스 연결을 확인할 수 없습니다.',
    type: HealthErrorResponseDto,
  })
  async check(): Promise<ApiResponse<HealthStatus>> {
    const health = await this.healthService.check();
    return createSuccessResponse(health);
  }
}
