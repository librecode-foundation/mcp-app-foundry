# OpenSpec — agent + contributor guide

This project follows the [OpenSpec](https://github.com/Fission-AI/OpenSpec)
convention for **specification-driven development**. Specs live alongside
the code; AI agents and humans both read and write here.

## Why

Requirements that live only in chat history get lost, drift, or contradict
each other. OpenSpec makes the **current state** of the product (what it
does today) and the **proposed state** (what we want it to do next) both
inspectable, diffable, and testable.

## Layout

```
openspec/
├── AGENTS.md                       # this file
├── specs/                          # CURRENT STATE — what ships today
│   ├── directory/spec.md
│   ├── submission/spec.md
│   ├── review/spec.md
│   ├── admin/spec.md
│   └── cli/spec.md
└── changes/                        # PROPOSED + ARCHIVED changes
    ├── <change-name>/              # proposed (not yet shipped)
    │   ├── proposal.md
    │   ├── design.md
    │   ├── tasks.md
    │   └── specs/<domain>/spec.md  # delta against current specs
    └── archive/
        └── YYYY-MM-DD-<change-name>/   # shipped + archived
            └── (same structure)
```

## Vocabulary

- **Spec**: a markdown file under `specs/<domain>/spec.md` describing the
  current behavior. Organized by **requirement** with at least one
  Gherkin-style **scenario** per requirement.
- **Change**: a proposal to add, modify, or remove requirements. Lives
  under `changes/<name>/`. Carries its own **delta spec** showing what
  changes vs the current spec.
- **Archived change**: a change that shipped. Moved to
  `changes/archive/YYYY-MM-DD-<name>/`. Preserves the proposal, design,
  tasks, and resulting deltas so the project's history stays inspectable.
- **Domain**: a top-level area of the system. Currently:
  `directory`, `submission`, `review`, `admin`, `cli`.
  See [`docs/domain.md`](../docs/domain.md) for the full DDD model.

## Authoring conventions

### proposal.md

```markdown
# Proposal: [Title]

## Intent
Why this change matters. The user/business problem.

## Scope
**In scope**
- ...

**Out of scope**
- ...

## Approach
High-level strategy. Refer to design.md for detail.

## Status
proposed | in-progress | shipped | archived
```

### design.md

Technical strategy: file changes, data flow, decisions and their
trade-offs. Use ADR-style "Decision / Why / Trade-offs" blocks for
material choices.

### tasks.md

Hierarchical numbered checklist (`1.`, `1.1`, `1.2`, `2.`, ...). Each
task should be small enough to fit in a single PR.

### specs/<domain>/spec.md (current-state spec)

```markdown
# <Domain> spec

## Purpose
One paragraph: what this domain is responsible for.

## Requirements

### Requirement: <Specific behavior>
The system SHALL ... (RFC 2119 keywords: MUST/SHALL, SHOULD, MAY)

#### Scenario: <Concrete example>
- GIVEN ...
- WHEN ...
- THEN ...
- AND ...
```

### Delta spec (in a change folder)

```markdown
## ADDED Requirements
### Requirement: ...

## MODIFIED Requirements
### Requirement: ...
(Previously: ...)

## REMOVED Requirements
### Requirement: ...
(Reason for removal)
```

## RFC 2119 keywords

- **MUST** / **SHALL** — absolute, no exceptions
- **MUST NOT** — absolute prohibition
- **SHOULD** — recommended; deviations need justification
- **SHOULD NOT** — discouraged
- **MAY** — optional

## Traceability

Every requirement has a stable id (`<DOMAIN>-REQ-<n>`) and every scenario
has an id (`<DOMAIN>-REQ-<n>.<m>`). Tests reference these ids so we can
go from "what does the system promise" to "what verifies the promise".

See [`docs/traceability.md`](../docs/traceability.md) for the live matrix.

## Workflow

1. Open a change folder under `openspec/changes/<name>/`.
2. Draft `proposal.md` (intent, scope, approach).
3. Draft delta `specs/<domain>/spec.md` describing the requirement
   ADDs/MODs/REMOVES.
4. Write/refine `design.md` and `tasks.md`.
5. Implement. Add or update tests so every scenario in the delta has a
   corresponding test (Vitest unit, or `*.feature` BDD scenario).
6. Once shipped: merge the delta into the canonical `openspec/specs/`
   files, then move the change folder to
   `changes/archive/YYYY-MM-DD-<name>/`.
