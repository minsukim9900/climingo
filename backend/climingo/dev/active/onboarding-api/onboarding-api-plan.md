# onboarding-api Implementation Plan
Last Updated: 2026-04-28

## Overview
최초 구글 로그인 후 닉네임 Redis 임시 선점 + 신체정보 등록 및 GUEST→USER role 전환 온보딩 API

---

## 전체 플로우

```
[1단계] POST /onboarding/nickname
  → DB + Redis로 닉네임 중복/선점 여부 확인
  → 사용 가능하면 Redis에 임시 저장 (TTL: 10분)
     - onboarding:user:{userId}     → "nickname"  (이 유저가 선점한 닉네임)
     - onboarding:nickname:{nickname} → "{userId}" (닉네임 선점 역방향 인덱스)
  → 200 OK

[2단계] POST /onboarding/survey
  → Redis에서 선점 닉네임 조회 (없으면 NICKNAME_NOT_RESERVED 에러)
  → DB 저장: nickname + gender + height + weight + reach + role=USER
  → Redis 선점 키 삭제
  → 쿠키 재발급:
     1. 기존 refresh token → Redis에서 삭제
     2. 새 refresh token 발급 → Redis에 USER role로 저장 → 쿠키 교체
     3. 새 access token 발급 (USER role) → 쿠키 교체
  → 200 OK
```

---

## Implementation Phases

### Phase 1: Entity 수정 (Effort: S)
- 1.1 `User.java` — `updateRole(Role)` 행위 메서드 추가
- 1.2 `User.java` — `updateSurveyInfo()` → `updateBodyInfo(Gender, Integer, Integer, Integer)` 리네이밍 (nickname 파라미터 제거)
- 1.3 Compile check — `./gradlew compileJava` passes

### Phase 2: Exception + DTO (Effort: S)
- 2.1 `ErrorCode.java` — `NICKNAME_NOT_RESERVED` 추가 (설문 제출 시 선점 닉네임 없는 경우)
- 2.2 `RegisterNicknameRequest.java` — Record + @NotBlank + @Size + @Pattern
- 2.3 `SurveyRequest.java` — nickname 필드 제거 (gender/height/weight/reach만 유지)
- 2.4 Compile check — `./gradlew compileJava` passes

### Phase 3: Redis Util (Effort: S)
- 3.1 `NicknameReservationUtil.java` — Redis 닉네임 선점 유틸
  - `reserve(Long userId, String nickname)` — 두 키 동시 저장 (TTL 10분)
  - `findReservedNickname(Long userId)` → `Optional<String>`
  - `delete(Long userId, String nickname)` — 두 키 삭제
  - `isReservedByOther(String nickname, Long userId)` → boolean
- 3.2 Compile check — `./gradlew compileJava` passes

### Phase 4: Service + Controller (Effort: M)
- 4.1 `UserOnboardingService.java` — 두 메서드 구현
  - `registerNickname(Long userId, RegisterNicknameRequest)`:
    1. DB 중복 확인 (`existsByNickname`)
    2. Redis 선점 확인 (`isReservedByOther`)
    3. Redis에 선점 저장 (`reserve`)
  - `registerSurvey(Long userId, SurveyRequest, HttpServletRequest, HttpServletResponse)`:
    1. Redis에서 선점 닉네임 조회 (없으면 NICKNAME_NOT_RESERVED)
    2. DB 저장: `updateNickname` + `updateBodyInfo` + `updateRole(USER)`
    3. Redis 선점 삭제
    4. 기존 refresh token 삭제 → 새 refresh token 발급 (USER role) → 쿠키 교체
    5. 새 access token 발급 (USER role) → 쿠키 교체
- 4.2 `UserOnboardingController.java` — 두 엔드포인트
  - `POST /onboarding/nickname`
  - `POST /onboarding/survey`
- 4.3 Compile check — `./gradlew compileJava` passes

### Phase 5: Test (Effort: M)
- 5.1 `UserOnboardingServiceTest.java` — @Nested, BDD given/when/then
- 5.2 `UserOnboardingControllerTest.java` — @SpringBootTest + MockMvc
- 5.3 Full build — `./gradlew build` passes

---

## Redis Key 설계

| Key | Value | TTL | 용도 |
|-----|-------|-----|------|
| `onboarding:user:{userId}` | `nickname` | 10분 | 이 유저가 선점한 닉네임 조회용 |
| `onboarding:nickname:{nickname}` | `{userId}` | 10분 | 닉네임 선점 중복 방지용 |

---

## API Endpoints

| Method | URL | Auth | Description | Request | Response |
|--------|-----|------|-------------|---------|----------|
| POST | /onboarding/nickname | GUEST | 닉네임 임시 선점 | `{"nickname":"string"}` | 200 OK |
| POST | /onboarding/survey | GUEST | 신체정보 등록 + role 전환 | `{"gender":"M","height":"175","weight":"70","reach":"180"}` | 200 OK |

---

## Exception Cases

| Exception | HTTP Status | When |
|-----------|------------|------|
| USER_NOT_FOUND | 404 | userId로 사용자 조회 실패 |
| DUPLICATE_NICKNAME | 409 | DB 또는 Redis에 이미 선점된 닉네임 |
| NICKNAME_NOT_RESERVED | 400 | 설문 제출 시 선점 닉네임이 Redis에 없는 경우 |

---

## 의존 컴포넌트

| 컴포넌트 | 용도 |
|---------|------|
| `StringRedisTemplate` | Redis 직접 조작 |
| `RefreshTokenUtil` | 기존 refresh token 삭제 + 신규 저장 |
| `RefreshTokenService` | 새 refresh token 발급 |
| `JwtProvider` | access token 재발급 |
| `CookieUtil` | 쿠키 삭제/추가 |
| `HashUtil` | refresh token 해싱 |

---

## Risks

| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| TTL 만료 후 설문 접근 | Medium | NICKNAME_NOT_RESERVED 에러 → 클라이언트에서 닉네임 재선점 안내 |
| 닉네임 선점 후 다른 기기로 설문 제출 | Low | userId 기반이므로 동일 유저면 정상 처리 |
| refresh token 쿠키 없이 survey 호출 | Low | cookie null 체크 → REFRESH_TOKEN_EXPIRED 에러 |
