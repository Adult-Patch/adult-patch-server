import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  code: string;

  @ApiProperty({
    example: 'selectedInterests must contain at least 1 elements',
  })
  message: string;

  @ApiProperty({ example: null, nullable: true, type: Object })
  data: null;

  @ApiProperty({ example: '2026-07-29T00:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '/api/v1/users/me/onboarding' })
  path: string;
}
