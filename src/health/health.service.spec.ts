import { ServiceUnavailableException } from '@nestjs/common';

import { describe, expect, it, jest } from '@jest/globals';

import { PrismaService } from '../database/prisma.service.js';
import { HealthService } from './health.service.js';

type QueryRawMock = (...args: unknown[]) => Promise<unknown>;

describe('HealthService', () => {
  it('데이터베이스 쿼리가 성공하면 UP 상태를 반환한다', async () => {
    const queryRawMock = jest.fn<QueryRawMock>().mockResolvedValue([
      {
        result: 1,
      },
    ]);

    const prisma = {
      $queryRaw: queryRawMock,
    } as unknown as PrismaService;

    const service = new HealthService(prisma);

    await expect(service.check()).resolves.toEqual({
      status: 'UP',
      database: 'UP',
    });

    expect(queryRawMock).toHaveBeenCalledTimes(1);
  });

  it('데이터베이스 쿼리가 실패하면 HTTP 503 예외를 던진다', async () => {
    const queryRawMock = jest
      .fn<QueryRawMock>()
      .mockRejectedValue(new Error('database unavailable'));

    const prisma = {
      $queryRaw: queryRawMock,
    } as unknown as PrismaService;

    const service = new HealthService(prisma);

    const error = await service
      .check()
      .catch((caughtError: unknown) => caughtError);

    expect(error).toBeInstanceOf(ServiceUnavailableException);

    expect((error as ServiceUnavailableException).getStatus()).toBe(503);

    expect(queryRawMock).toHaveBeenCalledTimes(1);
  });
});
