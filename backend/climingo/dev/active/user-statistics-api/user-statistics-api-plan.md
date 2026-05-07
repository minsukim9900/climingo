# user-statistics-api Implementation Plan
Last Updated: 2026-05-04

## Overview
GET /users/me/statistics — 인증된 사용자의 유형별 풀이 통계, 강점/약점을 반환하는 API
AI Chat 관련 필드(aiChat, aiChatStatus, shouldConnectSse)는 추후 구현 예정 — 현재는 null/false 고정 반환

## Implementation Phases

### Phase 1+2: Repository + DTO (Effort: M)
- Entity class — 신규 엔티티 없음 (UserProblem, UserProblemTypeCount 기존 사용)
- `UserProblemRepository.java` — extends JpaRepository
  - `countByUserAndStatus(User user, ProblemStatus status)` — 전체 성공 횟수
  - `countByUserAndStatusAndCompletedDateBetween(User user, ProblemStatus status, LocalDate start, LocalDate end)` — 월별 성공 횟수
  - **주의**: 두 쿼리 모두 반드시 `status = ProblemStatus.SUCCESS` 필터 포함 (completedDate는 IN_PROGRESS 시 null)
- `UserProblemTypeCountRepository.java` — extends JpaRepository, userId 기준 유형별 집계
- `CompletedProblemsResponse.java` — Record, 6개 필드: pinch / pocket / crimp / overhang / slab / balance
  - 포함 이유: 프론트엔드 스펙에서 요청한 6개 유형만 표시
  - 제외 유형: DYNAMIC, REACH, FOOTWORK, ENDURANCE (현재 스펙 외)
  - **확인 필요**: `pocket`이 DB의 실제 ProblemType.name 값인지 검증 (CLAUDE.md 목록에 없음)
- `GetUserStatisticsResponse.java` — Record + of() 팩토리
  - aiChat: null 고정
  - aiChatStatus: null 고정
  - shouldConnectSse: false 고정

### Phase 2: Service + Controller (Effort: M)
- `UserStatisticsService.java` — 통계 집계 로직
- `UserStatisticsController.java` — GET /users/me/statistics

### Phase 3: Test (Effort: M)
- `UserStatisticsServiceTest.java` — @ExtendWith(MockitoExtension.class), @Nested, BDD given/when/then
- `UserStatisticsControllerTest.java` — @WebMvcTest(UserStatisticsController.class) + @MockBean

## Domain Model

### 기존 엔티티 활용
| 엔티티 | 역할 |
|--------|------|
| `UserProblem` | `status = ProblemStatus.SUCCESS` 기준 전체/월별 운동 횟수 집계 |
| `UserProblemTypeCount` | problemType별 solvedCount 합산 → completedProblems, strength, focus |
| `ProblemType` | name 필드 기반 6개 유형 매핑 (소문자 변환) |
| `User` | nickname 조회 |

## API Endpoints
| Method | URL | Description | Request | Response |
|--------|-----|-------------|---------|----------|
| GET | /users/me/statistics | 사용자 통계 조회 | JWT | GetUserStatisticsResponse |

## Exception Cases
| Exception | HTTP Status | When |
|-----------|------------|------|
| USER_NOT_FOUND (1001) | 404 | JWT의 userId로 사용자를 찾을 수 없을 때 |

## Technical Decisions
- **completedProblems 매핑**: ProblemType.name 소문자 → 6개 필드 매핑, 해당 유형 데이터 없으면 0
- **strength/focus 계산**: UserProblemTypeCount 합산 내림차순 → 상위 최대 3개 strength, 하위 최대 3개 focus
- **AI Chat 필드**: aiChat=null, aiChatStatus=null, shouldConnectSse=false 고정 (SSE 구현 시 확장 예정)
- **Controller 테스트**: @WebMvcTest로 Web 레이어만 로드, Service는 @MockBean 처리
