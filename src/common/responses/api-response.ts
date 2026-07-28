export interface ApiResponse<T> {
  success: true;
  code: string;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  data: null;
  timestamp: string;
  path: string;
}

export function createSuccessResponse<T>(
  data: T,
  message = '요청을 정상적으로 처리했습니다.',
  code = 'SUCCESS',
): ApiResponse<T> {
  return {
    success: true,
    code,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
}
