---
description: Generate implementation plan with automatic review, then execute with specialized sub-agents.
argument-hint: Describe the feature to implement (e.g., "Attempt CRUD API", "body-type recommendation system")
---

You are the orchestrator for Spring Boot feature development. Follow each step precisely.

---

## STEP 1: Check for existing work

Check the `dev/active/` directory.
- Related task folder exists → **STEP 1-B**
- Not found → **STEP 2**

---

## STEP 1-B: Additional feature mode

1. Read the existing `context.md` and `tasks.md`
2. Update `context.md` (SESSION PROGRESS, Decisions)
3. Add a new Phase to `tasks.md` (continuing from existing phase numbers)
4. Show the user what changed and ask for confirmation:

```
📋 Adding to existing task: [task-name]

Changes:
- context.md: [added items]
- tasks.md: [added Phase/tasks]

Type "start implementation" to proceed.
```

5. On "start implementation" → go to **STEP 4**

---

## STEP 2: Create plan files

Determine task-name from `$ARGUMENTS` (lowercase + hyphens).

Read `.claude/commands/dev-docs/templates.md` to get the three file templates.
Create under `dev/active/[task-name]/`:
- `[task-name]-plan.md`
- `[task-name]-context.md`
- `[task-name]-tasks.md`

Fill in all placeholders with the actual feature details.

---

## STEP 3: Auto-review plan (before showing to user)

Immediately after creating the plan files, run the `plan-reviewer` agent:

```
Review the implementation plan at:
dev/active/[task-name]/[task-name]-plan.md

Also read:
- CLAUDE.md
- .claude/skills/springboot-dev-guidelines/SKILL.md

Return findings using your standard output format.
Do NOT wait for human approval — return findings directly.
```

After the agent returns:
- VERDICT `APPROVED` → keep plan as-is
- VERDICT `APPROVED_WITH_CHANGES` or `NEEDS_REVISION` → apply all items from "Recommended Plan Modifications" to `[task-name]-plan.md`

Then show the user:

```
✅ Plan created & reviewed: dev/active/[task-name]/

📋 Plan Summary:
[3-5 lines: phases, entities, endpoints, key decisions]

🔍 Review Result: [APPROVED / APPROVED_WITH_CHANGES]
[One line: what was auto-fixed, or "No issues found"]

❓ Please review:
- Any missing fields or domain requirements?
- Are the API endpoints correct?
- Any exception cases to add?

Share changes, or type "start implementation" to proceed.
```

**Do NOT write any code before receiving "start implementation".**

---

## STEP 4: Orchestrate sub-agents

On "start implementation", read `.claude/commands/dev-docs/agent-prompts.md` to get the exact prompts.
Replace `[task-name]` with the actual value in all prompts.
Run agents **sequentially (foreground)**.

---

### 4-A: Implementation — Entity + DTO + Service + Controller

Spawn `general-purpose` agent using **PROMPT: Implementation** from `agent-prompts.md`.

This single agent implements all four layers in order:
Entity → DTO → Service → Controller

maintaining full context across all layers without handoff.

After agent completes:
- compileJava **PASS** → proceed to 4-B
- compileJava **FAIL** → spawn `auto-error-resolver` using **PROMPT: auto-error-resolver (compile failure)**, then proceed to 4-B

---

### 4-B: Tests

Spawn `general-purpose` agent using **PROMPT: Test** from `agent-prompts.md`.

This agent starts fresh, reads the complete implementation, and designs test cases
with a different mindset: "what can go wrong?"

After agent completes:
- Tests **PASS** → proceed to 4-C
- Tests **FAIL** → spawn `auto-error-resolver` using **PROMPT: auto-error-resolver (test failure)**, then proceed to 4-C

---

### 4-C: Auto code review

Spawn `code-architecture-reviewer` agent:

```
Review the [task-name] feature implementation.

Project root: C:\Users\SSAFY\Desktop\S14P31A402\backend\climingo

Files to review: (read Key Files from dev/active/[task-name]/[task-name]-context.md)

Read CLAUDE.md and .claude/skills/springboot-dev-guidelines/SKILL.md for conventions.
Output: 🔴 Critical | 🟡 Important | 🟢 Minor | ✅ Good parts | Summary
Do NOT fix any code. Report findings only.
```

---

## STEP 5: Final summary

```
✅ [task-name] implementation complete

📦 Agents run:
- Implementation: Entity + DTO + Service + Controller ✅
- Tests:          ✅ (X/X passed)
- Code Review:    ✅

🔍 Review findings:
[Paste reviewer output here]

Let me know if anything needs to be fixed.
```
