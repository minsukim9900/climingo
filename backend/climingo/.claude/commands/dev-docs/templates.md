# Dev-Docs File Templates

Used by dev-docs.md to create plan/context/tasks files for each new feature.
Replace [task-name], [today's date], and all [...] placeholders when writing.

---

## plan.md template

```markdown
# [task-name] Implementation Plan
Last Updated: [today's date]

## Overview
[One-line summary of the feature]

## Implementation Phases

### Phase 1+2: Entity + DTO (Effort: S/M/L)
- Entity class — @Builder(private), of()/from() factory, behavior methods, no setters
- Enum classes — all domain enum values defined
- Repository interface — extends JpaRepository, custom queries if needed
- ErrorCode entries — domain error codes following existing number ranges
- Request DTO Records — @Valid, Korean validation messages, parsedXxx() if String fields
- Response DTO Records — fromEntity() static factory

### Phase 3: Service + Controller (Effort: S/M/L)
- Service — @Transactional(readOnly=true) class-level, @Transactional on write methods only
- Controller — @RestController, /{plural} path, @AuthenticationPrincipal for userId, ResponseBody<T> return

### Phase 4: Test (Effort: S/M/L)
- ServiceTest — @ExtendWith(MockitoExtension.class), @Nested, BDD given/when/then
- ControllerTest — @SpringBootTest + @AutoConfigureMockMvc + @ActiveProfiles("test")

## Domain Model
[Entity fields, relationships, enums — aligned with CLAUDE.md domain glossary]

## API Endpoints
| Method | URL | Description | Request | Response |
|--------|-----|-------------|---------|----------|

## Exception Cases
| Exception | HTTP Status | When |
|-----------|------------|------|

## Technical Decisions
- [Entity relationship strategy]
- [Validation strategy]
- [Other decisions]
```

---

## context.md template

```markdown
# [task-name] Context
Last Updated: [today's date]

## SESSION PROGRESS

### ✅ COMPLETED
- None

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files
[Full paths of files to be created/modified]

## Decisions
[Decisions made during planning]

## Dependencies
[Other domains or services this feature depends on]

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Read CLAUDE.md for conventions
4. Continue from the next unchecked task
```

---

## tasks.md template

```markdown
# [task-name] Tasks
Last Updated: [today's date]

## Phase 1+2: Entity + DTO ⏳ NOT STARTED
- [ ] [Entity].java — @Builder(private) + of() + behavior methods
- [ ] [Enum].java — enum values
- [ ] [Repository].java — extends JpaRepository
- [ ] ErrorCode.java — domain error codes added
- [ ] [Request DTOs] — Record + @Valid
- [ ] [Response DTOs] — Record + fromEntity()
- [ ] ./gradlew compileJava passes

## Phase 3: Service + Controller ⏳ NOT STARTED
- [ ] [Service].java — @Transactional + business logic
- [ ] [Controller].java — @RestController + endpoints
- [ ] ./gradlew compileJava passes

## Phase 4: Test ⏳ NOT STARTED
- [ ] [Service]Test.java — Mockito + @Nested
- [ ] [Controller]Test.java — @SpringBootTest + MockMvc
- [ ] ./gradlew build passes

## Final Verification ⏳ NOT STARTED
- [ ] ./gradlew build passes
- [ ] CLAUDE.md conventions followed
- [ ] No Entity setters, no @Data, no System.out.println
- [ ] All DTOs are Records
```
