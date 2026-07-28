import { ApiProperty } from '@nestjs/swagger';

export class ApiSuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'SUCCESS' })
  code: string;

  @ApiProperty({ example: '요청을 정상적으로 처리했습니다.' })
  message: string;

  @ApiProperty({ example: '2026-07-29T00:00:00.000Z' })
  timestamp: string;
}
