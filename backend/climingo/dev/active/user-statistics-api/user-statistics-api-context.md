# user-statistics-api Context
Last Updated: 2026-05-06

## SESSION PROGRESS

### ✅ COMPLETED
- Plan 작성, plan-reviewer 검증, 수정 반영
- Phase 1+2: Repository + DTO 구현
- Phase 3: Service + Controller 구현
- Phase 4: Test 구현 (ServiceTest 7/7, ControllerTest 2/2)
- 전체 리팩토링 (아래 상세 기술)
- QueryDSL 전환 구현 + 빌드 PASS

### 🟡 IN PROGRESS
- QueryDSL 전환 커밋 미완료 (context 한계로 중단됨)

### ⚠️ BLOCKERS
- 없음

---

## Handoff — Resume Instructions

### Immediate Next Action
아래 커밋을 먼저 실행:
```bash
git add src/main/java/co/kr/climingo/domain/climbing/history/repository/ \
        src/main/java/co/kr/climingo/domain/user/service/UserStatisticsService.java \
        src/test/java/co/kr/climingo/domain/user/service/UserStatisticsServiceTest.java

git commit -m "refactor: 통계 Repository JPQL을 QueryDSL로 전환

- UserProblemCountRepositoryImpl: SUM 집계 QueryDSL로 구현
- UserProblemTypeCountRepositoryImpl: GROUP BY 집계 QueryDSL로 구현
- UserProblemRepositoryImpl: JOIN + GROUP BY QueryDSL로 구현
- TypeCountProjection(JPQL interface projection) → TypeCountDto(record)로 교체

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

### Build Status
- `./gradlew build`: **PASS** (커밋 전에 확인 완료)
- `./gradlew test`: **PASS** (ServiceTest 7/7, ControllerTest 2/2)

### Current File State (미커밋 변경사항)
**삭제됨:**
- `TypeCountProjection.java` — JPQL projection interface, TypeCountDto로 교체되어 삭제

**수정됨:**
- `UserProblemCountRepository.java` — @Query 제거, UserProblemCountRepositoryCustom 확장
- `UserProblemRepository.java` — @Query 제거, UserProblemRepositoryCustom 확장
- `UserProblemTypeCountRepository.java` — @Query 제거, UserProblemTypeCountRepositoryCustom 확장
- `UserStatisticsService.java` — TypeCountProjection → TypeCountDto, .getTypeName()/.getCount() → record accessor로 변경
- `UserStatisticsServiceTest.java` — TypeCountProjection mock → TypeCountDto 직접 생성으로 변경

**신규 생성됨:**
- `TypeCountDto.java` — record(typeName, count) TypeCountProjection 대체
- `UserProblemCountRepositoryCustom.java` — 커스텀 interface
- `UserProblemCountRepositoryImpl.java` — QueryDSL 구현 (Expressions.numberTemplate으로 SUM)
- `UserProblemRepositoryCustom.java` — 커스텀 interface
- `UserProblemRepositoryImpl.java` — QueryDSL 구현 (JOIN + GROUP BY)
- `UserProblemTypeCountRepositoryCustom.java` — 커스텀 interface
- `UserProblemTypeCountRepositoryImpl.java` — QueryDSL 구현 (GROUP BY + SUM)

---

## Key Files (최종)

### Repository
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemRepository.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemRepositoryCustom.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemRepositoryImpl.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemCountRepository.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemCountRepositoryCustom.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemCountRepositoryImpl.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemTypeCountRepository.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemTypeCountRepositoryCustom.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/UserProblemTypeCountRepositoryImpl.java`
- `src/main/java/co/kr/climingo/domain/climbing/history/repository/TypeCountDto.java`

### Domain
- `src/main/java/co/kr/climingo/domain/climbing/problemtype/entity/ProblemTypeKey.java`

### DTO
- `src/main/java/co/kr/climingo/domain/user/dto/response/GetUserStatisticsResponse.java`
- `src/main/java/co/kr/climingo/domain/user/dto/response/ProblemTypeCountsResponse.java`

### Service / Controller
- `src/main/java/co/kr/climingo/domain/user/service/UserStatisticsService.java`
- `src/main/java/co/kr/climingo/domain/user/controller/UserStatisticsController.java`

### Test
- `src/test/java/co/kr/climingo/domain/user/service/UserStatisticsServiceTest.java`
- `src/test/java/co/kr/climingo/domain/user/controller/UserStatisticsControllerTest.java`

---

## Decisions (전체 세션 결정사항)

### 아키텍처
- **배치/실시간 분리**: 새벽 2시 기준 배치 실행 시간으로 구간 분리
  - 배치 구간: `user_problem_count`, `user_problem_type_count` 조회
  - 실시간 구간: `user_problem` 직접 조회
- **테이블 역할 분리**:
  - `user_problem_count` → totalCount, monthlyCount (풀이 횟수)
  - `user_problem_type_count` → completedProblems, strength, focus (유형별 횟수)
  - 분리 이유: 한 문제가 여러 유형이면 유형 합계로 totalCount 계산 시 중복 카운트 발생

### QueryDSL
- JPQL `@Query` 전면 제거 → QueryDSL Custom Repository 패턴 사용
- `NumberPath<Integer>.sum()` 호출 불가 (QueryDSL 6.10.1 openfeign 제약)
  → `Expressions.numberTemplate(Long.class, "coalesce(sum({0}), 0)", field)` 로 대체
- Tuple 조회 후 스트림으로 `TypeCountDto` 변환

### DTO
- `TypeCountProjection` (JPQL interface projection) → `TypeCountDto` (record) 교체
  - record는 mock 불필요, 테스트에서 직접 생성 가능

### 도메인
- ProblemType 6개 고정: PINCH, POCKET, CRIMP, SLOPER, BALANCE, DYNAMIC
- `ProblemTypeKey` enum으로 타입 안전성 확보, `EnumMap` 사용
- `UserProblem.completedDate(LocalDate)` → `completedAt(LocalDateTime)` 변경됨 (별도 commit에서 처리)
- CLAUDE.md ProblemType 목록 실제 DB 기준으로 수정

### 응답 타입
- Controller 반환: `ResponseBody<T>` (ResponseEntity 사용 안 함 — 프로젝트 컨벤션)
- totalCount, monthlyCount: Long 타입 (Integer 오버플로우 방지)
- completedProblems 필드: Long 타입

### AI Chat 필드
- aiChat, aiChatStatus, shouldConnectSse → 현재 null/false 고정
- SSE 구현 시 확장 예정

### 가이드 파일 수정
- `controller-api-patterns.md`: ResponseEntity → ResponseBody 패턴으로 변경
- `test-patterns.md`: @WebMvcTest → @SpringBootTest+@AutoConfigureMockMvc 패턴으로 변경
  (이유: 프로젝트 Security 설정과 @WebMvcTest 충돌)

## Dependencies
- `User`, `UserProblem`, `UserProblemCount`, `UserProblemTypeCount`, `ProblemType`, `ProblemTypeMapping` 엔티티 (기존)
- `ResponseBody<T>` 공통 응답 래퍼 (기존)
- `JPAQueryFactory` QueryDSL 설정 (기존 QuerydslConfig)
- `@AuthenticationPrincipal` JWT 인증 (기존 SecurityConfig)

## Quick Resume
1. Read this file
2. 위 Handoff 섹션의 커밋 명령어 실행
3. git status로 확인 후 완료
