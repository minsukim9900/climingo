---
description: Update dev documentation before context compaction. Saves current session state so the next session can resume seamlessly.
argument-hint: Optional - specific context or tasks to focus on (leave empty for comprehensive update)
---

We're approaching context limits. Please update the development documentation to ensure seamless continuation after context reset.

## Required Updates

### 1. Update Active Task Documentation

For each task in `dev/active/`:

**Update `[task-name]-context.md` with:**
- Current implementation state (which Phase, which task within that Phase)
- Key decisions made this session (Entity design choices, query strategies, API changes)
- Files created or modified this session and why
- Any blockers or issues discovered during implementation
- Exact next steps (what to do immediately when resuming)
- Spring Boot specific context:
  - New dependencies added to build.gradle
  - application.yml changes made
  - New Entity relationships established
  - Custom repository queries written
- Last Updated timestamp

**Update `[task-name]-tasks.md` with:**
- Mark completed tasks as ✅ with check
- Update Phase status labels: ⏳ NOT STARTED → 🔄 IN PROGRESS → ✅ COMPLETE
- Add any new tasks discovered during implementation
- Update in-progress tasks with current status notes
- Reorder priorities if the implementation order changed

### 2. Capture Session Context

Include any relevant information about:
- Complex problems solved (e.g., N+1 query resolution, JPA mapping issues)
- Architectural decisions made (e.g., chose unidirectional over bidirectional relationship)
- Tricky bugs found and fixed (e.g., @Transactional not propagating, LAZY loading outside session)
- Convention decisions (e.g., decided to use @ElementCollection instead of separate Entity for ProblemType)
- Performance observations (e.g., discovered that findAll without pagination loads too much data)
- Test strategy refinements (e.g., decided to use Testcontainers instead of H2 for integration tests)

### 3. Document Unfinished Work

Be specific about partially completed features:
- What file was being edited and what remains to be done in that file
- Exact state of any partially implemented method or class
- Whether the current code compiles (`./gradlew compileJava` status)
- Whether tests pass (`./gradlew test` status)
- Any temporary workarounds or TODOs left in the code
- Commands that need to be run on restart (e.g., database migration)

### 4. Create Handoff Notes

If the implementation was mid-Phase when context limit was reached:

```markdown
## Handoff — Resume Instructions

### Immediate Next Action
[Exactly what to do first when resuming]

### Current File State
- [file path]: [what was done, what remains]
- [file path]: [what was done, what remains]

### Build Status
- ./gradlew compileJava: [PASS/FAIL — if FAIL, what error]
- ./gradlew test: [PASS/FAIL/NOT RUN]

### Uncommitted Decisions
- [Any open questions that need answering before continuing]

### Important Context
- [Anything that would be hard to rediscover from code alone]
- [Workarounds that were applied and why]
- [Related issues found that should be addressed later]
```

### 5. Update CLAUDE.md (If Applicable)

If any new conventions were established during this session:
- Add new rules to the backend rules section
- Add new domain terms to the glossary
- Update the naming convention table if new patterns emerged

## Additional Context: $ARGUMENTS

**Priority**: Focus on capturing information that would be hard to rediscover or reconstruct from code alone. The code itself is preserved — what gets lost is the _why_ behind decisions and the _context_ of partial work.
