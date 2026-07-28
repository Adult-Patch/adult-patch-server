import { describe, expect, it, jest } from '@jest/globals';

import { HealthController } from './health.controller.js';

import { HealthService, type HealthStatus } from './health.service.js';

describe('HealthController', () => {
  it('공통 성공 응답 형식으로 상태를 반환한다', async () => {
    const health: HealthStatus = {
      status: 'UP',
      database: 'UP',
    };

    const checkMock = jest
      .fn<() => Promise<HealthStatus>>()
      .mockResolvedValue(health);

    const healthService = {
      check: checkMock,
    } as unknown as HealthService;

    const controller = new HealthController(healthService);

    const result = await controller.check();

    expect(checkMock).toHaveBeenCalledTimes(1);

    expect(result).toEqual({
      success: true,
      code: 'SUCCESS',
      message: '요청을 정상적으로 처리했습니다.',
      data: health,
      timestamp: expect.any(String),
    });
  });
});
