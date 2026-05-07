# user-ai-chat-stream Tasks
Last Updated: 2026-05-07

## Phase 1+2: DTO + Cache ✅ DONE
- [x] `ConnectAiChatResponse.java` — Record (message)
- [x] `GetCachedAiChatResponse.java` — Record (fullContent, generatedAt)
- [x] `StartAiChatResponse.java` — Record (message)
- [x] `StreamAiChatChunkResponse.java` — Record (content)
- [x] `UserAiChatCacheService.java` — Redis 캐시 read/write, write 실패 시 log.warn + 무시
- [x] `ChatClientConfig.java` — @Bean ChatClient (ChatClient.Builder 주입)
- [x] ./gradlew compileJava passes

## Phase 3: Service + Controller ✅ DONE
- [x] `UserAiChatService.java` — SseEmitter(180s) + @Qualifier("applicationTaskExecutor") + onTimeout/onCompletion/onError 핸들러 + AtomicBoolean cancelled + 캐시 분기 + ChatClient 스트리밍
- [x] `UserAiChatController.java` — GET /users/ai-chat/stream (produces text/event-stream)
- [x] `GetUserStatisticsResponse.java` 수정 — 캐시 데이터 반영 of() 추가
- [x] `UserStatisticsService.java` 수정 — UserAiChatCacheService 주입, aiChat/shouldConnectSse 실제 반환
- [x] ./gradlew compileJava passes

## Phase 4: Test ✅ DONE
- [x] `UserAiChatServiceTest.java` — @ExtendWith(MockitoExtension.class), @Nested, BDD given/when/then
  - [x] 캐시 히트: chatClient.prompt() 미호출 확인
  - [x] 캐시 미스: LLM 스트리밍 후 cacheService.saveCache() 호출 확인
  - [x] USER_NOT_FOUND: saveCache/chatClient 미호출 확인
- [x] `UserAiChatControllerTest.java` — @SpringBootTest + @AutoConfigureMockMvc + @ActiveProfiles("test") + @MockitoBean
  - [x] text/event-stream Content-Type 반환 확인
  - [x] 인증 없는 요청 401/302 반환 확인
- [x] ./gradlew build passes

## Final Verification ✅ DONE
- [x] ./gradlew build passes
- [x] CLAUDE.md conventions followed
- [x] No Entity setters, no @Data, no System.out.println
- [x] All DTOs are Records
- [x] SseEmitter timeout 설정 확인 (180s)
- [x] Redis TTL 설정 확인 (24h)
