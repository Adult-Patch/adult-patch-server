import { Test, TestingModule } from '@nestjs/testing';

import { HealthController } from './health.controller';
import { HealthService, HealthStatus } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  const healthStatus: HealthStatus = {
    status: 'UP',
    database: 'UP',
    service: 'adult-patch-server',
    checkedAt: '2026-07-28T00:00:00.000Z',
  };

  const healthServiceMock = {
    check: jest.fn().mockResolvedValue(healthStatus),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],

      providers: [
        {
          provide: HealthService,
          useValue: healthServiceMock,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('서버 상태를 반환한다', async () => {
    const result = await controller.getHealth();

    expect(healthServiceMock.check).toHaveBeenCalledTimes(1);

    expect(result).toEqual({
      success: true,
      code: 'SUCCESS',
      message: '서버가 정상적으로 실행 중입니다.',
      data: healthStatus,
      timestamp: expect.any(String),
    });
  });
});
