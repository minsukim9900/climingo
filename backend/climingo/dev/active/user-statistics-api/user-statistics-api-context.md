# user-statistics-api Context
Last Updated: 2026-05-04

## SESSION PROGRESS

### ✅ COMPLETED
- Plan 작성 및 리뷰
- Implementation: Repository, DTO, Service, Controller (Phase 1+2)
  - `UserProblemRepository.java` — JPA 파생 쿼리 메서드 2개
  - `UserProblemTypeCountRepository.java` — findAllByUser
  - `CompletedProblemsResponse.java` — Record + of(Map) 팩토리
  - `GetUserStatisticsResponse.java` — Record + of() 팩토리 (aiChat/aiChatStatus=null, shouldConnectSse=false 고정)
  - `UserStatisticsService.java` — findUserStatistics() (totalCount, monthlyCount, typeCountMap, strength/focus 계산)
  - `UserStatisticsController.java` — GET /users/me/statistics
- Tests (Phase 3)
  - `UserStatisticsServiceTest.java` — 7/7 passed (@ExtendWith(MockitoExtension), @Nested, BDD)
  - `UserStatisticsControllerTest.java` — 2/2 passed (@SpringBootTest + @AutoConfigureMockMvc)
  - ./gradlew build PASS

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- `pocket` ProblemType이 DB에 실제로 존재하는지 확인 필요 (CLAUDE.md 목록에 없음; 현재는 typeCountMap에 없으면 0으로 처리)

## Key Files

### 신규 생성 (구현 완료)
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemRepository.java` (18줄)
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemTypeCountRepository.java` (14줄)
- `src/main/java/co/kr/climingo/domain/user/dto/response/CompletedProblemsResponse.java` (25줄)
- `src/main/java/co/kr/climingo/domain/user/dto/response/GetUserStatisticsResponse.java` (40줄)
- `src/main/java/co/kr/climingo/domain/user/service/UserStatisticsService.java` (67줄)
- `src/main/java/co/kr/climingo/domain/user/controller/UserStatisticsController.java` (25줄)

### 테스트 (Phase 3 완료)
- `src/test/java/co/kr/climingo/domain/user/service/UserStatisticsServiceTest.java` (7 tests, all passed)
- `src/test/java/co/kr/climingo/domain/user/controller/UserStatisticsControllerTest.java` (2 tests, all passed)

## Decisions
- completedProblems: ProblemType.name 소문자 변환 → 6개 필드 매핑, 없는 유형은 0
- strength/focus: UserProblemTypeCount 합산 내림차순, 각 최대 3개
- aiChat / aiChatStatus / shouldConnectSse: 현재 null/false 고정, SSE 구현 시 확장
- ErrorCode 신규 추가 없음 (USER_NOT_FOUND 기존 코드 재사용)

## Dependencies
- `User`, `UserProblem`, `UserProblemTypeCount`, `ProblemType` 엔티티 (기존)
- `ResponseBody<T>` 공통 응답 래퍼 (기존)
- `@AuthenticationPrincipal` JWT 인증 (기존 SecurityConfig)

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Read CLAUDE.md for conventions
4. Continue from the next unchecked task
