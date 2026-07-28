import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

export interface HealthStatus {
  status: 'UP';
  database: 'UP';
  service: 'adult-patch-server';
  checkedAt: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthStatus> {
    try {
      await this.prisma.$queryRaw`
        SELECT 1
      `;

      return {
        status: 'UP',
        database: 'UP',
        service: 'adult-patch-server',
        checkedAt: new Date().toISOString(),
      };
    } catch (error) {
      const stack = error instanceof Error ? error.stack : undefined;

      this.logger.error('데이터베이스 상태 확인에 실패했습니다.', stack);

      throw new ServiceUnavailableException(
        '데이터베이스 연결을 확인할 수 없습니다.',
      );
    }
  }
}
