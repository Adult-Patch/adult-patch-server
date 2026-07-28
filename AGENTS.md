# 어른패치 서버 작업 규칙

- 커밋 메시지는 `[Type] : 작업 내용` 형식을 사용한다.
- `Type`의 첫 글자는 대문자로 작성한다.
- Controller, Service, Module의 역할을 분리한다.
- 비밀 값과 인증 정보를 코드에 직접 작성하지 않는다.
- 변경 후 `npm run lint`, `npm run test`, `npm run build`를 실행한다.
- 프론트엔드 API 계약과 공통 응답 형식을 임의로 변경하지 않는다.
- 작업 결과에는 변경한 파일과 검증 결과를 함께 보고한다.
- patchId는 공통 상수 목록에서 관리한다.
- 전체 학습 상태 변환 로직을 여러 Service에 복사하지 않는다.
- 완료 시각은 최초 값을 유지한다.
- 변경 API는 중복 요청에도 안전하게 동작해야 한다.
- Prisma transaction이 필요한 작업은 원자적으로 처리한다.
- 상대 TypeScript import는 NodeNext 설정에 맞춰 `.js` 확장자를 사용한다.
