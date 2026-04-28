# user-profile-update Implementation Plan
Last Updated: 2026-04-27

## Overview
로그인된 사용자의 닉네임/키/몸무게/팔길이를 각각 개별 PATCH 엔드포인트로 수정하는 API

## Implementation Phases

### Phase 1: Entity 행위 메서드 추가 (Effort: S)
- 1.1 `User.java` — `updateHeight()`, `updateWeight()`, `updateReach()` 행위 메서드 추가
  - Acceptance Criteria: setter 없이 행위 메서드만 사용, `updateNickname()`은 이미 존재
- 1.2 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 2: Exception + DTO (Effort: S)
- 2.1 `ErrorCode.java` — 추가 불필요 (USER_NOT_FOUND, DUPLICATE_NICKNAME 이미 존재)
- 2.2 `UpdateNicknameRequest.java` — Record + @NotBlank + 닉네임 형식 검증
- 2.3 `UpdateHeightRequest.java` — Record + @NotNull + @Min(100) @Max(250)
- 2.4 `UpdateWeightRequest.java` — Record + @NotNull + @Min(30) @Max(200)
- 2.5 `UpdateReachRequest.java` — Record + @NotNull + @Min(100) @Max(250)
- 2.6 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 3: Service + Controller (Effort: S)
- 3.1 `UserProfileService.java` — @Transactional(readOnly=true) 클래스 레벨, 각 필드별 update 메서드
  - `updateNickname(Long userId, UpdateNicknameRequest)` — 현재 닉네임과 동일하면 통과, 다른 값이면 중복 검사
  - `updateHeight(Long userId, UpdateHeightRequest)`
  - `updateWeight(Long userId, UpdateWeightRequest)`
  - `updateReach(Long userId, UpdateReachRequest)`
- 3.2 `UserProfileController.java` — @RestController, `/users/me` 경로, PATCH 메서드
- 3.3 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 4: Test (Effort: M)
- 4.1 `UserProfileServiceTest.java` — @Nested, BDD given/when/then, happy + exception cases
- 4.2 `UserProfileControllerTest.java` — @WebMvcTest, MockMvc, 상태코드 검증
- 4.3 Full build — Acceptance Criteria: `./gradlew build` passes

## Domain Model
User 엔티티 기존 필드:
- `nickname: String` (unique)
- `height: Short`
- `weight: Short`
- `reach: Short`

기존 행위 메서드:
- `updateNickname(String nickname)` — 이미 존재
- `updateSurveyInfo(...)` — 온보딩용 일괄 업데이트

추가할 행위 메서드:
- `updateHeight(Short height)`
- `updateWeight(Short weight)`
- `updateReach(Short reach)`

## API Endpoints
| Method | URL | Description | Request Body | Response |
|--------|-----|-------------|-------------|----------|
| PATCH | /users/me/nickname | 닉네임 수정 | `{"nickname": "string"}` | 200 OK |
| PATCH | /users/me/height | 키 수정 | `{"height": 175}` | 200 OK |
| PATCH | /users/me/weight | 몸무게 수정 | `{"weight": 70}` | 200 OK |
| PATCH | /users/me/reach | 팔길이 수정 | `{"reach": 180}` | 200 OK |

모든 엔드포인트: `@AuthenticationPrincipal Long userId` 활용, 응답 바디 없음 (Void)

## Exception Cases
| Exception | HTTP Status | When |
|-----------|------------|------|
| USER_NOT_FOUND | 404 | userId로 사용자 조회 실패 |
| DUPLICATE_NICKNAME | 409 | 현재 닉네임과 다른 값인데 이미 사용 중인 닉네임으로 변경 시도 시 |

## Risks
| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| 닉네임 중복 검사 누락 | Low | UserRepository.existsByNickname() 활용 (이미 구현됨) |
| Short 타입 범위 초과 | Low | @Min/@Max Jakarta Validation으로 컨트롤러 레벨 검증 |

## Technical Decisions
- **컨트롤러 분리**: 온보딩(`UserOnboardingController`)과 프로필 수정(`UserProfileController`) 분리 — 기능 책임 분리
- **서비스 분리**: `UserProfileService` 신규 생성 — 온보딩 로직과 프로필 수정 로직 독립 유지
- **응답 바디 없음**: 단순 수정 API이므로 `ResponseBody<Void>` + 200 OK 반환
- **개별 엔드포인트**: 필드별 PATCH 분리 — 클라이언트가 필요한 필드만 수정 가능
- **닉네임 동일값 허용**: 현재 닉네임과 동일한 값이면 중복 검사 없이 통과 (변경 없이 200 OK 반환)
