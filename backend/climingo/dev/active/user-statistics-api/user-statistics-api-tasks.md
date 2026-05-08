# user-statistics-api Tasks
Last Updated: 2026-05-06

## Phase 1+2: Repository + DTO ✅ DONE
- [x] `UserProblemRepository.java` — JPA 파생 쿼리 (count), QueryDSL (typeCount JOIN)
- [x] `UserProblemCountRepository.java` — QueryDSL (SUM totalCount, monthlyCount)
- [x] `UserProblemTypeCountRepository.java` — QueryDSL (GROUP BY typeCount)
- [x] `TypeCountDto.java` — record (typeName, count) TypeCountProjection 대체
- [x] `ProblemTypeKey.java` — enum (PINCH, POCKET, CRIMP, SLOPER, BALANCE, DYNAMIC)
- [x] `ProblemTypeCountsResponse.java` — Record, Long 타입 6개 필드, fromTypeCountMap(EnumMap)
- [x] `GetUserStatisticsResponse.java` — Record, Long totalCount/monthlyCount, of() 팩토리
- [x] ./gradlew compileJava passes

## Phase 2: Service + Controller ✅ DONE
- [x] `UserStatisticsService.java` — 새벽 2시 배치 기준, 배치+실시간 합산, EnumMap 유형집계
- [x] `UserStatisticsController.java` — GET /users/me/statistics, ResponseBody<T> 반환
- [x] ./gradlew compileJava passes

## Phase 3: Test ✅ DONE
- [x] `UserStatisticsServiceTest.java` — Mockito + @Nested, TypeCountDto 직접 생성 (7 tests)
- [x] `UserStatisticsControllerTest.java` — @SpringBootTest + @AutoConfigureMockMvc (2 tests)
- [x] ./gradlew build passes

## Phase 4: QueryDSL 전환 🔄 IN PROGRESS
- [x] `UserProblemCountRepositoryImpl.java` — Expressions.numberTemplate SUM 구현
- [x] `UserProblemTypeCountRepositoryImpl.java` — Tuple + GROUP BY 구현
- [x] `UserProblemRepositoryImpl.java` — JOIN + GROUP BY 구현
- [x] `TypeCountProjection.java` 삭제
- [x] ./gradlew build PASS
- [ ] **커밋 미완료** — context 한계로 중단, 아래 명령어 실행 필요:
  ```bash
  git add src/main/java/co/kr/climingo/domain/climbing/history/repository/ \
          src/main/java/co/kr/climingo/domain/user/service/UserStatisticsService.java \
          src/test/java/co/kr/climingo/domain/user/service/UserStatisticsServiceTest.java
  git commit -m "refactor: 통계 Repository JPQL을 QueryDSL로 전환 ..."
  ```

## Final Verification ✅ DONE
- [x] ./gradlew build passes
- [x] CLAUDE.md conventions followed (ProblemType 목록 수정 포함)
- [x] No Entity setters, no @Data, no System.out.println
- [x] All DTOs are Records
- [x] controller-api-patterns.md ResponseBody 패턴으로 가이드 수정
- [x] test-patterns.md @SpringBootTest 패턴으로 가이드 수정
