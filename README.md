# 어른패치 서버

어른패치 앱의 사용자 학습 상태를 저장하고 제공하기 위한 REST API 서버입니다.

현재 단계에서는 로컬 개발 환경과 데이터베이스 연결, 공통 응답 형식, API 문서,
Health API까지 구성되어 있습니다. 사용자 상태 API는 다음 단계에서 구현합니다.

프론트엔드 저장소: <https://github.com/Adult-Patch/adult-patch-app.git>

## 기술 구성

- Node.js 20.19 이상
- TypeScript
- NestJS 11
- Prisma ORM 7
- SQLite
- Joi
- class-validator / class-transformer
- Swagger
- Jest

로컬 개발에 Docker와 PostgreSQL은 사용하지 않습니다.

## 로컬 실행

1. 패키지를 설치합니다.

   ```bash
   npm install
   ```

2. 환경 변수 파일을 준비합니다.

   ```bash
   cp .env.example .env
   ```

   Windows PowerShell에서는 다음 명령을 사용할 수 있습니다.

   ```powershell
   Copy-Item .env.example .env
   ```

3. Prisma Client와 로컬 SQLite 데이터베이스를 준비합니다.

   ```bash
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   ```

4. 개발 서버를 실행합니다.

   ```bash
   npm run start:dev
   ```

기본 포트는 `3000`입니다.

## 확인 주소

- Health API: <http://localhost:3000/api/v1/health>
- Swagger: <http://localhost:3000/docs>

Health API는 서버 응답뿐 아니라 SQLite에 `SELECT 1` 쿼리를 실행해 실제 연결 상태를
확인합니다. 데이터베이스 확인에 실패하면 HTTP 503을 반환합니다.

## 환경 변수

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=file:./dev.db
CORS_ORIGINS=http://localhost:5173,http://localhost,https://localhost,capacitor://localhost
```

여러 CORS 출처는 쉼표로 구분합니다.

## 공통 응답 형식

성공 응답:

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "요청을 정상적으로 처리했습니다.",
  "data": {},
  "timestamp": "2026-07-29T00:00:00.000Z"
}
```

오류 응답:

```json
{
  "success": false,
  "code": "ERROR_CODE",
  "message": "오류 설명",
  "data": null,
  "timestamp": "2026-07-29T00:00:00.000Z",
  "path": "/api/v1/..."
}
```

## 프론트엔드 상태 계약

프론트엔드가 서버에 저장할 사용자 상태는 아래 필드를 기준으로 합니다.

- `onboardingCompleted`
- `selectedSituation`
- `selectedInterests`
- `experienceLevel`
- `completedPatchIds`
- `completedMissionIds`
- `reviewCompletedPatchIds`
- `patchSelections`
- `patchReviewSelections`
- `patchProgress`
- `patchCompletedAt`

현재 프론트엔드는 `adult-patch:app-state` 키의 localStorage를 사용합니다. 서버 API가
구현되면 서버 데이터를 원본으로 사용하고 localStorage는 캐시 또는 비로그인 임시
데이터로 사용합니다.

## 현재 구현 범위

- 전역 API prefix `/api/v1`
- 환경 변수 검증
- 환경 변수 기반 CORS
- 전역 ValidationPipe
- 전역 예외 필터와 공통 오류 응답
- Prisma Client 연결과 종료 처리
- SQLite 초기 `Member` 모델과 migration
- Health API
- Swagger 문서
- Health Controller/Service 테스트

## 다음 구현 범위

아래 API는 아직 구현하지 않았습니다.

- `GET /api/v1/users/me/state`
- `PATCH /api/v1/users/me/onboarding`
- `POST /api/v1/patches/:patchId/selection`
- `POST /api/v1/patches/:patchId/review-selection`
- `PATCH /api/v1/patches/:patchId/progress`
- `POST /api/v1/patches/:patchId/review-complete`
- `POST /api/v1/patches/:patchId/complete`
- `DELETE /api/v1/users/me/state`

인증 도입 전 임의의 사용자 ID를 body에서 받는 임시 API는 만들지 않습니다. 사용자
컨텍스트는 추후 JWT 인증 계층에서 제공하도록 설계합니다.

## 검증 명령

```bash
npm run format
npm run lint
npm run test
npm run build
```
