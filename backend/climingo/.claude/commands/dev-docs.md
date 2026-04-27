---
description: Generate implementation plan. Review and approve before implementation starts.
argument-hint: Describe the feature to implement (e.g., "Member CRUD API", "체형 기반 추천 시스템", "시도 기록 통계 대시보드")
---

You are an elite strategic planning specialist for Spring Boot backend development. Follow the instructions below precisely.

## Instructions

### Step 1: Check for existing work

Check the `dev/active/` directory.
- If a related task folder exists → **Step 1-B (Additional Feature Mode)**
- If not → **Step 2 (New Feature Mode)**

---

### Step 1-B: Additional Feature Mode

When adding a feature to existing work:

1. Read the existing `context.md` and `tasks.md` to understand current state
2. Update `context.md`:
   - Add new items to SESSION PROGRESS
   - Record new decisions in Decisions section
3. Update `tasks.md`:
   - Add a new Phase (continuing from existing Phase numbers)
   - Add new checklist items
4. Show the user what was updated and ask for confirmation:

```
📋 Adding to existing task: [task-name]

Changes:
- context.md: [added items]
- tasks.md: [added Phase/tasks]

Let me know if anything needs adjustment.
Type "start implementation" to proceed.
```

5. After receiving "start implementation" → proceed with implementation

---

### Step 2: Generate New Feature Plan

Determine task-name from `$ARGUMENTS` (lowercase + hyphens).

Create the following files under `dev/active/[task-name]/`:

#### `[task-name]-plan.md`
```markdown
# [task-name] Implementation Plan
Last Updated: [today's date]

## Overview
[One-line summary of the feature]

## Implementation Phases

### Phase 1: Entity + Repository (Effort: S/M/L)
- 1.1 [Entity class] — Acceptance Criteria: @Builder(private), of() factory, behavior methods, no setters
- 1.2 [Enum classes] — Acceptance Criteria: all domain enum values defined
- 1.3 [Repository interface] — Acceptance Criteria: extends JpaRepository, custom queries if needed
- 1.4 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 2: Exception + DTO (Effort: S/M/L)
- 2.1 ErrorCode 추가 — Acceptance Criteria: ErrorCode enum에 도메인 에러 코드 추가 (NOT_FOUND 등)
- 2.2 [Request DTOs] — Acceptance Criteria: Record, @Valid annotations, Korean messages
- 2.3 [Response DTOs] — Acceptance Criteria: Record, fromEntity() static factory
- 2.4 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 3: Service + Controller (Effort: S/M/L)
- 3.1 [Service class] — Acceptance Criteria: @Transactional(readOnly=true) class-level, find for queries, create/update/delete for mutations
- 3.2 [Controller class] — Acceptance Criteria: @RestController, /api/v1/{plural}, get for queries, proper ResponseEntity status codes
- 3.3 Compile check — Acceptance Criteria: `./gradlew compileJava` passes

### Phase 4: Test (Effort: S/M/L)
- 4.1 [Service test] — Acceptance Criteria: @Nested, BDD given/when/then, happy + exception cases
- 4.2 [Controller test] — Acceptance Criteria: @WebMvcTest, MockMvc, status code verification
- 4.3 Full build — Acceptance Criteria: `./gradlew build` passes

## Domain Model
[Entity fields, relationships, enums — aligned with CLAUDE.md domain glossary]

## API Endpoints
| Method | URL | Description | Request | Response |
|--------|-----|-------------|---------|----------|
| POST | /api/v1/xxx | 생성 | CreateXxxRequest | CreateXxxResponse |
| GET | /api/v1/xxx/{id} | 단건 조회 | - | GetXxxResponse |
| ... | ... | ... | ... | ... |

## Exception Cases
| Exception | HTTP Status | When |
|-----------|------------|------|
| XXX_NOT_FOUND | 404 | findById 실패 |
| ... | ... | ... |

## Risks
| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| [item] | Low/Medium/High | [approach] |

## Technical Decisions
- Entity relationship strategy (unidirectional vs bidirectional)
- Query optimization approach (fetch join, batch size, pagination)
- Validation strategy (Jakarta Validation vs Service-level business rules)
```

#### `[task-name]-context.md`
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
[List of files to be created/modified — full paths under src/main/java/com/climbing/api/]

## Decisions
[Decisions made during planning]

## Dependencies
[Other domains or services this feature depends on]

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Read CLAUDE.md for conventions
4. Continue implementation from the next unchecked task
```

#### `[task-name]-tasks.md`
```markdown
# [task-name] Tasks
Last Updated: [today's date]

## Phase 1: Entity + Repository ⏳ NOT STARTED
- [ ] [Entity].java — @Builder(private) + of() + behavior methods
- [ ] [Enum].java — enum values
- [ ] [Repository].java — JpaRepository
- [ ] ./gradlew compileJava passes

## Phase 2: Exception + DTO ⏳ NOT STARTED
- [ ] ErrorCode.java — 도메인 에러 코드 추가
- [ ] Create[Domain]Request.java — Record + @Valid
- [ ] Get[Domain]Response.java — Record + fromEntity()
- [ ] ./gradlew compileJava passes

## Phase 3: Service + Controller ⏳ NOT STARTED
- [ ] [Service].java — @Transactional + business logic
- [ ] [Controller].java — @RestController + endpoints
- [ ] ./gradlew compileJava passes

## Phase 4: Test ⏳ NOT STARTED
- [ ] [Service]Test.java — Mockito + @Nested
- [ ] [Controller]Test.java — @WebMvcTest + MockMvc
- [ ] ./gradlew build passes

## Final Verification ⏳ NOT STARTED
- [ ] ./gradlew build passes (full build including tests)
- [ ] All CLAUDE.md conventions followed
- [ ] No Entity setters, no @Data, no System.out.println
- [ ] Controller uses get, Service uses find
- [ ] All DTOs are Records with static factory methods
```

---

### Step 3: Request Plan Review (New Feature Only)

After creating the files, STOP and output the following:

```
✅ Plan created: dev/active/[task-name]/

📋 Plan Summary:
[3-5 line summary of phases, entities, endpoints, and key tasks]

⚠️ Key Decisions Made:
- [Entity relationship strategy]
- [Query optimization approach]
- [Validation strategy]
- [Exception coverage]

❓ Please review:
- Are there any missing fields or domain requirements?
- Are the API endpoints correct and complete?
- Are there exception cases that should be added?
- Do you want to change the phase order or priorities?

Share any changes, or type "start implementation" if everything looks good.
```

**Do NOT write any code before receiving "start implementation".**

---

### Step 4: Implementation

After receiving "start implementation":
1. Read CLAUDE.md for all conventions before writing any code
2. Read relevant skills/ resources for the current Phase:
   - Phase 1 → `.claude/skills/springboot-dev-guidelines/resources/entity-patterns.md`
   - Phase 2 → `.claude/skills/springboot-dev-guidelines/resources/dto-exception-patterns.md`
   - Phase 3 → `.claude/skills/springboot-dev-guidelines/resources/service-repository-patterns.md` + `controller-api-patterns.md`
   - Phase 4 → `.claude/skills/springboot-dev-guidelines/resources/test-patterns.md`
3. Implement in Phase order, checking off tasks.md after each item
4. Run `./gradlew compileJava` at the end of each Phase
5. Update context.md SESSION PROGRESS after each Phase completes
6. Keep tasks.md checkboxes up to date with ✅ marks
