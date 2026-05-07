# user-ai-chat-stream Implementation Plan
Last Updated: 2026-05-07

## Overview
GET /users/ai-chat/stream — 인증된 사용자의 유형별 통계를 Spring AI로 분석해 SSE로 스트리밍 반환. Redis 캐시 히트 시 즉시 종료, 미스 시 chunk 스트리밍 후 캐시 저장.

## Implementation Phases

### Phase 1+2: DTO + Cache Service (Effort: S)
- `ConnectAiChatResponse.java` — Record (message)
- `GetCachedAiChatResponse.java` — Record (fullContent, generatedAt)
- `StartAiChatResponse.java` — Record (message)
- `StreamAiChatChunkResponse.java` — Record (content)
- `UserAiChatCacheService.java` — Redis 캐시 read/write (RedisTemplate<String,String> + ObjectMapper). write 실패 시 log.warn + 예외 무시
- `ChatClientConfig.java` — Spring AI ChatClient Bean 설정
- ErrorCode 추가 없음 (SSE 스트림 내부에서 completeWithError 처리)

### Phase 3: Service + Controller (Effort: M)
- `UserAiChatService.java` — SseEmitter(180s) 생성, `@Qualifier("applicationTaskExecutor")` TaskExecutor로 비동기 실행, `onTimeout(() -> emitter.complete())` 등록, `onCompletion`/`onError`에 AtomicBoolean cancelled 플래그 세팅(클라이언트 강제 종료 시 스트림 중단), 캐시 확인, ChatClient 스트리밍, 캐시 저장
- `UserAiChatController.java` — GET /users/ai-chat/stream, produces text/event-stream
- `UserStatisticsService.java` 수정 — `UserAiChatCacheService` 주입, aiChat/aiChatStatus/shouldConnectSse 실제 값 반환
- `GetUserStatisticsResponse.java` 수정 — 캐시 존재 시 aiChat/aiChatStatus 채우는 of() 오버로드 추가

### Phase 4: Test (Effort: M)
- `UserAiChatServiceTest.java` — @ExtendWith(MockitoExtension.class), @Nested, BDD given/when/then
- `UserAiChatControllerTest.java` — @SpringBootTest + @AutoConfigureMockMvc + @ActiveProfiles("test") + @MockitoBean (프로젝트 test-patterns.md 기준, @WebMvcTest 미사용)

## Domain Model

### SSE Event Flow
```
→ connected  (항상 첫 번째)
→ cached     (캐시 히트 시 fullContent+generatedAt 즉시 반환 후 종료)
→ started    (캐시 미스: 생성 시작 신호)
→ chunk × N  (LLM 토큰 스트리밍)
→ (complete) (스트림 종료)
```

### Redis Cache
| 항목 | 값 |
|------|----|
| Key  | `ai-chat:statistics:{userId}` |
| Value | JSON: `{"fullContent":"...", "generatedAt":"2026-03-21T09:12:33"}` |
| TTL  | 24시간 |
| Template | RedisTemplate<String, String> (기존 Bean 사용) |

### Spring AI 연동
- `ChatClient` (spring-ai-starter-model-openai 자동 설정) — `ChatClient.Builder` 주입
- `chatClient.prompt().user(prompt).stream().content()` → `Flux<String>` 구독
- `.blockLast()` 는 executor 스레드에서 호출 (SseEmitter 비동기 패턴)
- LLM 프롬프트: 사용자의 strength/focus/completedProblems 기반 한국어 분석 요청

## API Endpoints
| Method | URL | Description | Request | Response |
|--------|-----|-------------|---------|----------|
| GET | /users/ai-chat/stream | 통계 AI 분석 SSE | JWT | SseEmitter (text/event-stream) |

## SSE Event Payloads
| Event | Data Record | 설명 |
|-------|-------------|------|
| connected | `ConnectAiChatResponse(message)` | 연결 확인 |
| cached | `GetCachedAiChatResponse(fullContent, generatedAt)` | 캐시 히트, 즉시 종료 |
| started | `StartAiChatResponse(message)` | 생성 시작 |
| chunk | `StreamAiChatChunkResponse(content)` | LLM 토큰 조각 |

## Exception Cases
| Exception | 처리 방식 | When |
|-----------|----------|------|
| USER_NOT_FOUND (1001) | emitter.completeWithError() | userId로 사용자 없음 |
| ChatClient 오류 | emitter.completeWithError() | LLM 호출 실패 |
| Redis 오류 | 캐시 없는 것처럼 처리, 스트리밍 진행 | 캐시 읽기 실패 |

## Technical Decisions
- **SseEmitter + TaskExecutor**: WebFlux 미사용, Spring MVC SseEmitter + `@Qualifier("applicationTaskExecutor")` TaskExecutor로 비동기 처리
- **Spring AI ChatClient.stream()**: Flux<String> 반환 → executor 스레드에서 `.blockLast()` 블로킹 (Reactor는 classpath에 있으나 WebFlux 서블릿 없으므로 non-Reactor 스레드에서 block 안전)
- **클라이언트 강제 종료 처리**: `AtomicBoolean cancelled` 플래그를 `onCompletion`/`onError` 핸들러에서 세팅, chunk 전송 루프에서 매 반복마다 확인해 스레드 누수 방지
- **캐시 갱신 정책**: SSE 스트리밍 완료 후에만 Redis 저장 (부분 저장 방지). 저장 실패 시 log.warn 후 무시
- **동시 연결 중복 생성 (v1 허용)**: 동일 userId의 동시 SSE 연결 시 LLM 중복 호출 가능. v1에서는 허용하고, 마지막 응답이 캐시를 덮어씀. 추후 Redis SETNX 락으로 개선 예정
- **GetUserStatisticsResponse 확장**: 캐시 존재 시 aiChat=content, aiChatStatus="CACHED", shouldConnectSse=false; 미스 시 shouldConnectSse=true
- **SseEmitter timeout**: 180초 (3분) — 타임아웃 시 `onTimeout(() -> emitter.complete())` 핸들러로 명시적 종료
