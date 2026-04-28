# Dev-Docs Agent Prompts

Prompts used by dev-docs.md when spawning sub-agents.
Replace [task-name] with the actual task name before use.

---

## PROMPT: Implementation — Entity + DTO + Service + Controller

```
You are implementing a complete Spring Boot feature (Entity → DTO → Service → Controller).

Project root: C:\Users\SSAFY\Desktop\S14P31A402\backend\climingo

## Read these files first (in order)
1. CLAUDE.md
2. dev/active/[task-name]/[task-name]-plan.md
3. .claude/skills/springboot-dev-guidelines/resources/entity-patterns.md
4. .claude/skills/springboot-dev-guidelines/resources/dto-exception-patterns.md
5. .claude/skills/springboot-dev-guidelines/resources/service-repository-patterns.md
6. .claude/skills/springboot-dev-guidelines/resources/controller-api-patterns.md
7. src/main/java/co/kr/climingo/common/exception/ErrorCode.java (existing error codes)

## Implement in this exact order

### 1. Entity
- @NoArgsConstructor(access = PROTECTED)
- @Builder(access = AccessLevel.PRIVATE) + private constructor
- of() factory (2+ params) or fromXxx() (1 param)
- Behavior methods only — NO setters
- @Enumerated(EnumType.STRING) on all enum fields
- @ManyToOne(fetch = FetchType.LAZY) on relationships

### 2. Enum classes
- All domain enum values as defined in plan.md

### 3. Repository
- extends JpaRepository
- Custom queries if needed

### 4. ErrorCode entries
- Add to the existing ErrorCode enum
- Follow existing number ranges (User: 1000s, Attempt: 2000s, etc.)

### 5. Request DTO Records
- @Valid with Korean validation messages
- parsedXxx() method if field is String type for numeric input

### 6. Response DTO Records
- fromEntity() static factory method

### 7. Service
- @Service, @Transactional(readOnly=true) at class level, @RequiredArgsConstructor
- Write methods: @Transactional
- Query method prefix: find
- Mutation method prefix: create / update / delete
- All findById failures: .orElseThrow(() -> new GlobalException(ErrorCode.XXX))
- Never return Entity directly — always convert to DTO

### 8. Controller
- @RestController, @RequestMapping("/{plural}"), @RequiredArgsConstructor
- @AuthenticationPrincipal Long userId for authenticated endpoints
- @Valid @RequestBody on all request DTOs
- Return ResponseBody<T> directly (not wrapped in ResponseEntity)
- Query method prefix: get
- Mutation method prefix: create / update / delete

## After implementation
1. Run: ./gradlew compileJava
   - If Q-class error → ./gradlew clean compileJava
   - Fix all remaining errors before continuing
2. Mark all Phase 1+2 and Phase 3 items ✅ in dev/active/[task-name]/[task-name]-tasks.md
3. Add Implementation to COMPLETED in dev/active/[task-name]/[task-name]-context.md
4. Update Key Files section in context.md with ALL created/modified file paths

## Report back
- Files created/modified (with line counts)
- API endpoints implemented: [METHOD] [URL]
- compileJava result: PASS or FAIL (include error summary if FAIL)
- Any design decisions made
```

---

## PROMPT: Test

```
You are writing tests for a Spring Boot feature.

Project root: C:\Users\SSAFY\Desktop\S14P31A402\backend\climingo

## Read these files first (in order)
1. CLAUDE.md
2. dev/active/[task-name]/[task-name]-plan.md (especially Exception Cases section)
3. .claude/skills/springboot-dev-guidelines/resources/test-patterns.md
4. All implementation files (check Key Files in context.md for paths)

## Write ServiceTest
- @ExtendWith(MockitoExtension.class)
- @InjectMocks for the Service, @Mock for each dependency
- @Nested + @DisplayName (Korean description) per method under test
- Method names: givenCondition_whenAction_thenResult
- Structure: // given / // when & then
- Cover: every happy path + every exception case from plan.md

## Write ControllerTest
- @SpringBootTest + @AutoConfigureMockMvc + @ActiveProfiles("test")
  DO NOT use @WebMvcTest — conflicts with this project's Security config
- @MockitoBean for the Service
- Mock authentication principal (Long userId) using:
  SecurityMockMvcRequestPostProcessors.authentication(
    new UsernamePasswordAuthenticationToken(userId, null,
      List.of(new SimpleGrantedAuthority("ROLE_USER")))
  )
- Test: 200 success cases, 400 validation errors, business error status codes

## After writing tests
1. Run: ./gradlew test --tests "[full.package.path.ServiceTest]" — fix failures
2. Run: ./gradlew test --tests "[full.package.path.ControllerTest]" — fix failures
3. Run: ./gradlew build
4. Mark Phase 4 and Final Verification items ✅ in tasks.md
5. Add Tests to COMPLETED in context.md

## Report back
- ServiceTest: X/X passed
- ControllerTest: X/X passed
- ./gradlew build result: PASS or FAIL
```

---

## PROMPT: auto-error-resolver (compile failure)

```
Fix compilation errors in the Spring Boot project.

Project root: C:\Users\SSAFY\Desktop\S14P31A402\backend\climingo

Context: errors occurred after implementing [phase-description] for [task-name].

Steps:
1. Run ./gradlew compileJava to collect current errors
2. Group by priority: missing class/import → type mismatch → cascading
3. Fix root causes first following CLAUDE.md conventions
   - Never add setters to fix errors
   - Use GlobalException(ErrorCode.XXX) for exception handling
4. Run ./gradlew compileJava again to verify — repeat until PASS

Report:
- Errors found (count + categories)
- Root cause
- Fixes applied (file + what changed)
- Final ./gradlew compileJava result: PASS or FAIL
```

---

## PROMPT: auto-error-resolver (test failure)

```
Fix test failures in the Spring Boot project.

Project root: C:\Users\SSAFY\Desktop\S14P31A402\backend\climingo

Context: test failures occurred after Phase 4 implementation for [task-name].

Steps:
1. Run ./gradlew test --tests "[package].*" to see all failures
2. Diagnose root causes
3. Fix following CLAUDE.md conventions:
   - Do NOT change production code to make tests pass
   - Fix the test to match production code behavior
   - Keep @Nested, BDD style, givenCondition_whenAction_thenResult naming
4. Run ./gradlew build to verify full pass

Report:
- Test failures (count + names)
- Root cause per failure
- Fixes applied
- Final ./gradlew build result: PASS or FAIL
```
