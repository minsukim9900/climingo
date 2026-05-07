# user-ai-chat-stream Context
Last Updated: 2026-05-07

## SESSION PROGRESS

### ✅ COMPLETED
- Phase 1+2: DTO Records + UserAiChatCacheService + ChatClientConfig
- Phase 3: UserAiChatService + UserAiChatController + GetUserStatisticsResponse 수정 + UserStatisticsService 수정
- Phase 4: UserAiChatServiceTest (3/3) + UserAiChatControllerTest (2/2) + UserStatisticsServiceTest 수정
- ./gradlew build PASS (78 tests, 0 failed)

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files

### 신규 생성
- `src/main/java/co/kr/climingo/common/config/ChatClientConfig.java`
- `src/main/java/co/kr/climingo/domain/user/controller/UserAiChatController.java`
- `src/main/java/co/kr/climingo/domain/user/service/UserAiChatService.java`
- `src/main/java/co/kr/climingo/domain/user/service/UserAiChatCacheService.java`
- `src/main/java/co/kr/climingo/domain/user/dto/response/ConnectAiChatResponse.java`
- `src/main/java/co/kr/climingo/domain/user/dto/response/GetCachedAiChatResponse.java`
- `src/main/java/co/kr/climingo/domain/user/dto/response/StartAiChatResponse.java`
- `src/main/java/co/kr/climingo/domain/user/dto/response/StreamAiChatChunkResponse.java`

### 수정
- `src/main/java/co/kr/climingo/domain/user/dto/response/GetUserStatisticsResponse.java`
- `src/main/java/co/kr/climingo/domain/user/service/UserStatisticsService.java`

### 신규 생성 (Phase 4)
- `src/test/java/co/kr/climingo/domain/user/service/UserAiChatServiceTest.java`
- `src/test/java/co/kr/climingo/domain/user/controller/UserAiChatControllerTest.java`

### 수정 (Phase 4)
- `src/test/java/co/kr/climingo/domain/user/service/UserStatisticsServiceTest.java` — UserAiChatCacheService @Mock 추가, shouldConnectSse 단언 수정

## Decisions
- Spring AI `ChatClient` 직접 사용 (external AI 서버 미사용, 이미 spring-ai-starter-model-openai 의존성 포함)
- `ChatClient.Builder` 주입받아 `ChatClientConfig`에서 `@Bean ChatClient` 생성
- `SseEmitter` + `TaskExecutor` 조합으로 비동기 SSE (WebFlux 의존성 불필요)
- Redis `RedisTemplate<String, String>` 기존 Bean 재사용, ObjectMapper로 JSON 직렬화
- LLM 캐시 TTL: 24시간
- 캐시 Redis Key 패턴: `ai-chat:statistics:{userId}`
- `UserAiChatService`는 `@Qualifier("applicationTaskExecutor")`가 생성자 파라미터에 필요하여 Lombok `@RequiredArgsConstructor` 대신 명시적 생성자 사용

## Dependencies
- `UserStatisticsService` — 통계 데이터(strength, focus, completedProblems) 조회
- `UserRepository` — userId → User 조회
- `RedisTemplate<String, String>` (기존 Bean)
- `ChatClient` (Spring AI, 신규 Bean 등록)
- `ObjectMapper` (Spring Boot 자동 설정 Bean)
- `TaskExecutor` (Spring Boot 기본 Bean: applicationTaskExecutor)

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Read CLAUDE.md for conventions
4. Continue from the next unchecked task
