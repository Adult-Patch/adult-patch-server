export interface ApiSuccessResponse<T> {
  success: true;
  code: 'SUCCESS';
  message: string;
  data: T;
  timestamp: string;
}

export function createSuccessResponse<T>(
  data: T,
  message = '요청이 정상적으로 처리되었습니다.',
): ApiSuccessResponse<T> {
  return {
    success: true,
    code: 'SUCCESS',
    message,
    data,
    timestamp: new Date().toISOString(),
  };
}
