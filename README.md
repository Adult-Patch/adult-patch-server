# 어른패치 서버

어른패치 앱의 사용자 학습 상태를 저장하고 제공하기 위한 REST API 서버입니다.

현재 단계에서는 로컬 개발 환경과 데이터베이스 연결, 공통 응답 형식, API 문서,
Health API, 사용자 학습 상태 조회 및 온보딩 저장 API까지 구성되어 있습니다.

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
   npx prisma migrate dev
   ```

4. 개발 서버를 실행합니다.

   ```bash
   npm run start:dev
   ```

기본 포트는 `3001`입니다.

## 확인 주소

- Health API: <http://localhost:3001/api/v1/health>
- 사용자 학습 상태 조회: <http://localhost:3001/api/v1/users/me/state>
- 온보딩 저장: `PATCH http://localhost:3001/api/v1/users/me/onboarding`
- Swagger: <http://localhost:3001/docs>

Health API는 서버 응답뿐 아니라 SQLite에 `SELECT 1` 쿼리를 실행해 실제 연결 상태를
확인합니다. 데이터베이스 확인에 실패하면 HTTP 503을 반환합니다.

## 환경 변수

```dotenv
NODE_ENV=development
PORT=3001
DATABASE_URL=file:./dev.db
DEV_MEMBER_ID=00000000-0000-4000-8000-000000000001
CORS_ORIGINS=http://localhost:5173,http://localhost,https://localhost,capacitor://localhost
```

여러 CORS 출처는 쉼표로 구분합니다.

### 개발용 현재 회원

JWT 인증을 아직 도입하지 않았으므로 로컬 개발 환경에서는 `DEV_MEMBER_ID`의 UUID를
현재 회원 ID로 사용합니다. API 요청의 body, query, path에서는 `memberId`를 받지
않습니다. 요청 시 해당 회원이 없으면 `Member` 레코드를 자동 생성하고, 있으면 기존
레코드를 사용합니다.

이 방식은 개발용 임시 구현이며 운영 인증이 아닙니다. JWT 인증 도입 시 인증된 요청
컨텍스트에서 현재 회원을 가져오는 구현으로 교체해야 합니다.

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

현재 프론트엔드는 `adult-patch:app-state` 키의 localStorage를 사용합니다. 프론트
remote 연동 전까지 서버 상태 API와 별도로 동작합니다.

## API 목록

- `GET /api/v1/health`
- `GET /api/v1/users/me/state`
- `PATCH /api/v1/users/me/onboarding`

온보딩 저장 요청 예시:

```json
{
  "selectedSituation": "independence",
  "selectedInterests": ["daily-life", "finance"],
  "experienceLevel": "beginner"
}
```

온보딩 저장 후 응답의 `data`에는 일부 필드가 아닌 전체 사용자 학습 상태가
반환됩니다.

## 현재 구현 범위

- 전역 API prefix `/api/v1`
- 환경 변수 검증
- 환경 변수 기반 CORS
- 전역 ValidationPipe
- 전역 예외 필터와 공통 오류 응답
- Prisma Client 연결과 종료 처리
- SQLite 초기 `Member` 모델과 migration
- 개발용 현재 회원 자동 생성
- 사용자 학습 상태 조회
- 온보딩 저장
- 온보딩, 패치 진행, 선택, 완료 기록 테이블 구조
- Health API
- Swagger 문서
- Health 및 Users Controller/Service 테스트

## 다음 구현 범위

아래 기능은 아직 구현하지 않았습니다.

- JWT 인증
- 소셜 로그인
- 패치 선택 저장 API
- 패치 진행 저장 API
- 최종 확인 완료 API
- 미션 및 패치 완료 API
- 상태 초기화 API
- 프론트 remote 연동
- PostgreSQL 배포 전환

인증 도입 전 임의의 사용자 ID를 body에서 받는 API는 만들지 않습니다.

## 검증 명령

```bash
npm run format
npm run prisma:generate
npx prisma migrate dev
npm run lint
npm test -- --runInBand
npm run build
```
