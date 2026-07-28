import { ApiProperty } from '@nestjs/swagger';

export class HealthDataDto {
  @ApiProperty({ example: 'UP' })
  status: string;

  @ApiProperty({ example: 'UP' })
  database: string;
}

export class HealthResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'SUCCESS' })
  code: string;

  @ApiProperty({ example: '요청을 정상적으로 처리했습니다.' })
  message: string;

  @ApiProperty({ type: HealthDataDto })
  data: HealthDataDto;

  @ApiProperty({ example: '2026-07-29T00:00:00.000Z' })
  timestamp: string;
}

export class HealthErrorResponseDto {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ example: 'DATABASE_UNAVAILABLE' })
  code: string;

  @ApiProperty({ example: '데이터베이스 연결 상태를 확인할 수 없습니다.' })
  message: string;

  @ApiProperty({ example: null, nullable: true, type: Object })
  data: null;

  @ApiProperty({ example: '2026-07-29T00:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/api/v1/health' })
  path: string;
}
