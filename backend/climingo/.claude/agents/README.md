# Agents

Specialized agents for complex, multi-step tasks in the climbing service Spring Boot backend.

---

## What Are Agents?

Agents are autonomous Claude instances that handle specific complex tasks. Unlike skills (which provide inline guidance), agents:
- Run as separate sub-tasks with focused expertise
- Work autonomously with minimal supervision
- Have specialized knowledge of project conventions
- Return comprehensive reports when complete

---

## Available Agents (7)

| Agent | Model | Purpose | When to Use |
|-------|-------|---------|-------------|
| **auto-error-resolver** | default | Fix compilation/runtime errors | After build failures or hook alerts |
| **code-architecture-reviewer** | sonnet | Review code for convention adherence | After implementing a feature |
| **plan-reviewer** | opus | Review implementation plans | Before starting complex features |
| **refactor-planner** | default | Analyze and plan refactoring | When code needs restructuring |
| **code-refactor-master** | opus | Execute approved refactoring | After refactor plan is approved |
| **documentation-architect** | inherit | Create/update documentation | When docs need writing |
| **web-research-specialist** | sonnet | Research technical issues | When debugging or evaluating options |

---

## Workflow: Which Agent When?

```
Planning a feature?
  └─ plan-reviewer → reviews your plan before coding

Finished coding?
  └─ code-architecture-reviewer → checks convention compliance

Build failed?
  └─ auto-error-resolver → fixes compilation/runtime errors

Code needs cleanup?
  └─ refactor-planner → analyzes and creates plan
  └─ code-refactor-master → executes approved plan

Need docs?
  └─ documentation-architect → creates API/architecture docs

Stuck on a technical issue?
  └─ web-research-specialist → researches solutions online
```

---

## How to Use

Ask Claude to use a specific agent:

```
"Use the plan-reviewer agent to review my implementation plan"
"Run the code-architecture-reviewer on the Attempt domain"
"Use auto-error-resolver to fix the build errors"
```

Or Claude may suggest an agent based on the situation.

---

## Agent Pairs

Some agents work best in sequence:

- **refactor-planner** → **code-refactor-master**: Plan first, then execute
- **plan-reviewer** → implementation → **code-architecture-reviewer**: Review plan, build, then review code
- **auto-error-resolver** → **code-architecture-reviewer**: Fix errors, then verify conventions
