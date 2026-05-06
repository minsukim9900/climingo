# onboarding-api Context
Last Updated: 2026-04-28

## SESSION PROGRESS

### ✅ COMPLETED
- None

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files

### 수정 파일
- `src/main/java/co/kr/climingo/domain/user/entity/User.java` — updateRole() 추가, updateBodyInfo() 리네이밍
- `src/main/java/co/kr/climingo/common/exception/ErrorCode.java` — NICKNAME_NOT_RESERVED 추가
- `src/main/java/co/kr/climingo/domain/user/dto/request/SurveyRequest.java` — nickname 제거
- `src/main/java/co/kr/climingo/domain/user/service/UserOnboardingService.java` — 전면 수정
- `src/main/java/co/kr/climingo/domain/user/controller/UserOnboardingController.java` — nickname 엔드포인트 추가

### 생성 파일
- `src/main/java/co/kr/climingo/domain/user/dto/request/RegisterNicknameRequest.java`
- `src/main/java/co/kr/climingo/domain/user/util/NicknameReservationUtil.java`
- `src/test/java/co/kr/climingo/domain/user/service/UserOnboardingServiceTest.java`
- `src/test/java/co/kr/climingo/domain/user/controller/UserOnboardingControllerTest.java`

## Decisions
- 닉네임 선점: Redis TTL 10분, 키 2개 (user→nickname, nickname→userId)
- 설문 완료 시 GUEST→USER role 변경 + 쿠키 전체 재발급
- refresh token도 Redis에 role 저장하므로 rotate 필요
- `NicknameReservationUtil`을 별도 클래스로 분리 (RefreshTokenUtil 패턴 참고)

## Dependencies
- `StringRedisTemplate` — Redis 조작
- `RefreshTokenUtil` — refresh token 삭제/저장
- `RefreshTokenService` — 새 refresh token 발급
- `JwtProvider` — access token 재발급
- `CookieUtil` — 쿠키 삭제/추가
- `HashUtil` — refresh token 해싱

## Quick Resume
1. 이 파일 읽기
2. tasks.md에서 남은 작업 확인
3. CLAUDE.md + plan.md 확인
4. 다음 미완료 태스크부터 구현 재개
