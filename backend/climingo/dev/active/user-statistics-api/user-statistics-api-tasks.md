# user-statistics-api Tasks
Last Updated: 2026-05-04

## Phase 1+2: Repository + DTO ✅ DONE
- [x] `UserProblemRepository.java` — countByUserAndStatus, countByUserAndStatusAndCompletedDateBetween
- [x] `UserProblemTypeCountRepository.java` — findAllByUser (유형별 solvedCount 집계)
- [x] `CompletedProblemsResponse.java` — Record (pinch/pocket/crimp/overhang/slab/balance)
- [x] `GetUserStatisticsResponse.java` — Record + of() 팩토리 (aiChat=null, aiChatStatus=null, shouldConnectSse=false 고정)
- [x] ./gradlew compileJava passes

## Phase 2: Service + Controller ✅ DONE
- [x] `UserStatisticsService.java` — findUserStatistics() (통계 집계, strength/focus 계산)
- [x] `UserStatisticsController.java` — GET /users/me/statistics
- [x] ./gradlew compileJava passes

## Phase 3: Test ✅ DONE
- [x] `UserStatisticsServiceTest.java` — Mockito + @Nested (통계 집계, strength/focus 순서 검증)
- [x] `UserStatisticsControllerTest.java` — @SpringBootTest + @AutoConfigureMockMvc + @MockitoBean (200 정상, 미인증 302)
- [x] ./gradlew build passes

## Final Verification ✅ DONE
- [x] ./gradlew build passes
- [x] CLAUDE.md conventions followed
- [x] No Entity setters, no @Data, no System.out.println
- [x] All DTOs are Records
