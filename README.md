<p align="center">
  <img src="./assets/banner.png" alt="Rezacrown/skills — Antigravity-native skills, composable core agents, and passive multi-session hooks" width="100%" />
</p>

# Rezacrown / skills

A portable, Antigravity-native toolkit of **26 modular skills**, **7 composable core subagents**, a thin `AGENTS.md`, and a passive `SessionStart` radar hook. Run one bootstrap command to drop a complete, synchronized multi-session engineering workflow into any local or remote Antigravity workspace.

## Quick start: add to your workspace

Requires Node.js 18+ (zero npm dependencies). GitHub Issues features use the `gh` CLI when available and fall back cleanly when absent.

### Option A: Antigravity remote agent

Paste this into a remote Antigravity session inside your target repository (adjust `--groups` to match your stack):

```text
Clone https://github.com/Rezacrown/skills.git into a temporary directory, run:
  node <temp-dir>/scripts/bootstrap.mjs . --groups standard,workflow,engineering,frontend
Delete the temporary clone afterward, then commit .agents/ and AGENTS.md.
```

### Option B: Local CLI bootstrap

Clone once anywhere on your machine, inspect available groups, and bootstrap any target repository:

```bash
git clone https://github.com/Rezacrown/skills.git ~/agentic-skills

# See every skill group and agent group
node ~/agentic-skills/scripts/bootstrap.mjs --list

# Default base: standard + workflow + engineering skills + 7 core agents + radar hook + AGENTS.md
node ~/agentic-skills/scripts/bootstrap.mjs /path/to/your-repo

# Next.js / product repo with landing page copy & SEO
node ~/agentic-skills/scripts/bootstrap.mjs /path/to/your-repo \
  --groups standard,workflow,engineering,frontend,marketing

# Full-stack Web3 repo
node ~/agentic-skills/scripts/bootstrap.mjs /path/to/your-repo \
  --groups standard,workflow,engineering,frontend,web3

# Install every group
node ~/agentic-skills/scripts/bootstrap.mjs /path/to/your-repo --groups all
```

### Bootstrap options

| Flag | Default | Effect |
| --- | --- | --- |
| `--groups <list>` | `standard,workflow,engineering` | Comma-separated skill groups (`standard`, `workflow`, `engineering`, `frontend`, `marketing`, `web3`) or `all` |
| `--agents <list>` | `core` | Comma-separated agent groups (`core`) or `all` |
| `--no-agents` | off | Skip installing `.agents/plugins/agentic-specialists/` |
| `--no-hooks` | off | Skip installing `.agents/hooks.json` and `.agents/scripts/session-radar.mjs` |
| `--no-agents-md` | off | Skip copying `AGENTS.md` |
| `--force-agents-md` | off | Overwrite an existing `AGENTS.md` (existing files are left untouched by default) |
| `--list` | — | Print all available skill and agent groups |

### What gets installed in your workspace

Everything stays self-contained inside `.agents/` plus a thin root `AGENTS.md`:

```text
your-repo/
├── AGENTS.md                                      # Peer-level tone, docs/ vs. Issues split, Stop & Confirm gate
└── .agents/
    ├── hooks.json                                 # Passive SessionStart radar (5s timeout, non-blocking)
    ├── scripts/
    │   └── session-radar.mjs                      # Surfaces docs/ files and open GitHub Issues at session start
    ├── skills/
    │   └── <skill-name>/SKILL.md                  # Flat standard layout auto-discovered by Antigravity
    └── plugins/
        └── agentic-specialists/
            ├── plugin.json                        # Native Antigravity plugin manifest for subagent discovery
            └── agents/<agent-name>.md             # Selected core specialists ready for invoke_subagent
```

### Optional: global communication tone

To use the concise, peer-level communication style across every Antigravity chat on your machine (even outside bootstrapped repos), copy the `## Communication` section from [AGENTS.md](./AGENTS.md) into `~/.gemini/config/AGENTS.md`.

## How the workflow stays in sync across sessions

Multi-session agent work breaks down when architectural decisions live only in one chat window or when tasks and specs duplicate each other. This suite separates durable knowledge from active work tracking:

- **`docs/` (durable knowledge in Git, created lazily):**
  - `docs/glossary.md` for canonical domain vocabulary
  - `docs/adr/` for hard-to-reverse architectural trade-offs
  - `docs/features/` for settled feature behavior specs and verification seams
  - `docs/research/` for primary-source findings (facts separated from opinions)
  - `docs/product-context.md` for ICP, positioning, customer language, and verified proof points
- **GitHub Issues (actionable work):** vertical tracer-bullet tickets with blocking edges that point back to `docs/features/` instead of duplicating prose.
- **Passive `SessionStart` radar:** `.agents/scripts/session-radar.mjs` runs automatically at session start and prints a brief index of existing `docs/` files and open GitHub Issues. On a fresh repo with neither, it emits `{}` with zero noise.
- **Free in discussion, anchored in execution:** Brainstorming sessions stay open to challenging past ADRs and exploring unconventional ideas. During implementation, if code, a feature spec, an ADR, or a GitHub Issue contradict each other, the agent stops immediately and asks you to confirm before proceeding.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/diagrams/workflow-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/diagrams/workflow-light.svg" />
    <img alt="Multi-session workflow showing Main Agent discovery and planning, durable repo docs and GitHub Issues, and Execution Sessions oriented by the SessionStart radar" src="./assets/diagrams/workflow-light.svg" width="100%" />
  </picture>
</p>

## Composable core agents

Instead of hardcoding rigid multi-step pipelines inside agent prompts, each specialist in `agents/core/` stays thin (~25 to 35 lines) and workflow-agnostic. It declares only a focused role, explicit Antigravity `tools:` permissions, default skill pointers, and an I/O + conflict-escalation contract.

That lets you compose any sequence on the fly, including a UI-first hackathon loop: build clickable mock flows behind clean adapter seams with `ui-builder`, audit mock UI vs. spec/ADR mismatches with `gap-checker`, decide what to trim or adapt, then hand off real integration to `implementer` and `reviewer`.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/diagrams/agents-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/diagrams/agents-light.svg" />
    <img alt="Composable core agent architecture showing Main Agent dispatching explorer, researcher, ui-builder, gap-checker, implementer, reviewer, and debugger backed by 26 skills and repo docs" src="./assets/diagrams/agents-light.svg" width="100%" />
  </picture>
</p>

| Agent | Tool boundary | Role |
| --- | --- | --- |
| `explorer` | `read_file`, `run_command` *(read-only)* | Fast codebase recon: maps files, seams, blast radius, and test commands |
| `researcher` | `read_file`, `write_file`, `search_web`, `run_command` | External primary-source research via web search and direct URL/repo fetch (facts vs. opinions) |
| `ui-builder` | `read_file`, `edit_file`, `write_file`, `run_command` | Builds clickable UI flows with mock data isolated behind clean adapter seams |
| `gap-checker` | `read_file`, `run_command` *(read-only)* | Audits two-way gaps (mock UI vs. `docs/features/` & ADRs, or issues vs. code) with trim-vs-adapt options |
| `implementer` | `read_file`, `edit_file`, `write_file`, `run_command`, `manage_task` | Production implementation and real integration; adopts domain skills from the brief and stops on conflicts |
| `reviewer` | `read_file`, `run_command` *(read-only)* | Independent diff audit along Standards & Craft, Spec & Architecture, or domain security lenses |
| `debugger` | `read_file`, `edit_file`, `write_file`, `run_command`, `manage_task` | Builds a tight red-capable repro loop first, isolates root cause, and locks it down with a regression test |

## Skill catalog (26 skills)

Every skill is opt-in and composable. Use `compass` anytime you want a quick map of which skill fits the moment.

### Standard (`--groups standard`)

| Skill | Purpose |
| --- | --- |
| `compass` | Lightweight opt-in router across all skills and core agents |
| `project-init` | Inspects a target repo, recommends skill groups, and guides safe setup |
| `skill-craft` | Antigravity-native authoring standard for skills, composable agents, and `AGENTS.md` |

### Workflow (`--groups workflow`)

| Skill | Purpose |
| --- | --- |
| `grilling` | Socratic design-tree interview primitive (frontier rounds, agent looks up facts, user decides) |
| `grill-architecture` | System-level architecture and domain interview writing `docs/glossary.md` and sparing `docs/adr/` entries |
| `grill-feature` | Feature-level interview clarifying flows, architectural fit, contracts, edge cases, and non-goals before coding |
| `to-spec` | Synthesizes a settled discussion into `docs/features/<slug>.md` without starting a new interview |
| `to-tickets` | Splits a spec into vertical tracer-bullet GitHub Issues with blocking edges (`.scratch/` fallback if no remote) |
| `research` | Background research on any topic (technical, news, market, product) separating facts from opinions into `docs/research/` |
| `implement` | Single-session execution aligned with `docs/` and governed by the Stop & Confirm gate |
| `implement-spec` | Parallel Antigravity subagent orchestration over a feature's ticket graph onto one integration branch |
| `code-review` | Parallel two-axis diff review checking Standards & Craft alongside Spec & Architecture alignment |
| `diagnosing-bugs` | Systematic 6-phase diagnosis built around a fast, deterministic, red-capable feedback loop |
| `handoff` | Concise pointer-based summary for switching sessions mid-task without duplicating durable `docs/` |

### Technical

| Group | Skills | Focus |
| --- | --- | --- |
| `engineering` | `codebase-design`, `diagram-design`, `prototype`, `tdd` | Deep-module vocabulary, native Antigravity editorial SVG diagrams (zero Mermaid slop), throwaway logic/UI prototypes, vertical red-green TDD |
| `frontend` | `structuring-frontend` | 5-layer downward modular frontend pattern (`_components`, `_hooks`, `utils/`, `services/`, `integrations/`, `lib/`) |
| `marketing` | `product-context`, `copywriting`, `copy-editing`, `seo` | Customer-focused positioning (`docs/product-context.md`), anti-AI-slop landing/README/UI copy, 6-sweep editing, CRO + Next.js App Router & frontend metadata |
| `web3` | `web3-architecture-grill`, `solidity`, `privy` | Web3 system design, production smart contracts, and live-doc Privy auth/wallet/smart-account integration |

## Extending for your own stack

- **Add a skill:** Create `skills/<category>/<skill-name>/SKILL.md` (self-contained, no cross-skill `../` links). If you introduce a new category folder, register it in `.agents/skills.json` and `GROUP_PATHS` in `scripts/bootstrap.mjs`.
- **Add a specialist agent:** Drop a `.md` file into `agents/core/` following the frontmatter in existing agents (`name`, `description`, `subagent: true`, `mainAgent: false`, explicit `tools:`). For a project-specific Domain Lead that delegates to core workers, include `invoke_subagent` in `tools:` and set `mainAgent: true` if you want to chat with it directly as a main session.

## Credits

Selected workflow, diagram, and marketing patterns are adapted for Antigravity from MIT-licensed open-source references: [mattpocock/skills](https://github.com/mattpocock/skills), [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design), and [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills).
