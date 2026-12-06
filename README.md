# Agentic Skills

A portable, Antigravity-native suite of agent skills, minimal rules, and a passive `SessionStart` radar hook designed for multi-session engineering workflows and zero-friction remote agent bootstrapping.

## Design Philosophy

- **Peer-level communication:** `AGENTS.md` sets an intermediate-to-senior engineering baseline — direct, concise, natural prose without hand-holding or filler.
- **Free in discussion, anchored in execution:** Brainstorming and architecture sessions stay open to unconventional options and challenging past decisions. Execution sessions respect settled specs/ADRs and trigger a **Stop & Confirm Gate** whenever code, specs, ADRs, or GitHub Issues contradict each other.
- **Clean context separation (no split-brain):**
  - `docs/` holds durable repo knowledge separated by context (`docs/glossary.md`, `docs/adr/`, `docs/features/`, `docs/research/`).
  - **GitHub Issues** hold actionable tasks, vertical tracer-bullet tickets, and bugs (referencing `docs/` by path instead of duplicating prose).
- **Passive orientation, not bureaucracy:** `.agents/hooks.json` runs `scripts/session-radar.mjs` at `SessionStart` to passively list available `docs/` and open GitHub Issues — fast, read-only, non-blocking.

## Repository Structure

```text
agentic-skills/
├── AGENTS.md                         # Always-on guidelines (tone, docs/ vs Issues, Stop & Confirm)
├── .agents/
│   ├── skills.json                   # Registers grouped skill directories for Antigravity discovery
│   └── hooks.json                    # Passive SessionStart knowledge radar
├── agents/
│   └── core/                         # 7 thin, workflow-agnostic composable specialist subagents
│       ├── explorer.md               # Read-only codebase recon & seam mapping
│       ├── researcher.md             # Web + URL/repo primary-source research (facts vs. opinions)
│       ├── ui-builder.md             # Clickable mock UI isolated behind clean adapter seams
│       ├── gap-checker.md            # Read-only alignment audit (UI mock vs. spec/ADR or issues vs. code)
│       ├── implementer.md            # Production code & integration (adopts injected domain skills)
│       ├── reviewer.md               # Read-only adversarial diff review
│       └── debugger.md               # Tight red-loop debugging & regression lockdown
├── scripts/
│   ├── bootstrap.mjs                 # One-command installer for skills, specialist agents, hooks & AGENTS.md
│   └── session-radar.mjs             # Cross-platform Node ESM hook script
└── skills/
    ├── standard/                     # Meta & repo standardization
    │   ├── compass/                  # Lightweight opt-in router
    │   ├── project-init/             # Repo setup & remote-agent bootstrap skill
    │   └── skill-craft/              # Antigravity skill & AGENTS.md authoring standard
    ├── workflow/                     # Discovery, planning, execution & quality
    │   ├── grilling/                 # Core Socratic design-tree interview engine
    │   ├── grill-architecture/       # System-level grill -> docs/glossary.md & docs/adr/
    │   ├── grill-feature/            # Feature-level grill -> clarifies direction before dev
    │   ├── to-spec/                  # Synthesize settled discussion -> docs/features/<slug>.md
    │   ├── to-tickets/               # Vertical tracer-bullet tickets -> GitHub Issues
    │   ├── research/                 # Background research on any topic (facts vs. opinions) -> docs/research/
    │   ├── implement/                # Single-session execution with Stop & Confirm gate
    │   ├── implement-spec/           # Parallel Antigravity subagent orchestration over ticket graph
    │   ├── code-review/              # Parallel two-axis review (Standards & Craft + Spec & Architecture)
    │   ├── diagnosing-bugs/          # Tight-feedback-loop bug & perf diagnosis
    │   └── handoff/                  # Lightweight pointer-based cross-session handoff
    └── technical/                    # Domain & engineering craft skills
        ├── engineering/              # codebase-design, diagram-design, tdd, prototype
        ├── frontend/                 # structuring-frontend
        ├── marketing/                # product-context, copywriting, copy-editing, seo
        └── web3/                     # web3-architecture-grill, solidity, privy
```

## Quick Bootstrap

### For an Antigravity Remote Agent

Give the remote agent this repository URL and tell it which groups you need, for example:

> Clone `https://github.com/Rezacrown/skills.git` into a temp directory and run `node <clone>/scripts/bootstrap.mjs . --groups standard,workflow,engineering,frontend`, then delete the temp clone and commit `.agents/` and `AGENTS.md`.

### Local CLI Usage

List available groups and skills:

```bash
node scripts/bootstrap.mjs --list
```

Bootstrap a target repository (default groups: `standard,workflow,engineering`):

```bash
node scripts/bootstrap.mjs /path/to/target-repo
```

Include frontend, marketing, and/or Web3 groups, or everything:

```bash
node scripts/bootstrap.mjs /path/to/target-repo --groups standard,workflow,engineering,frontend,marketing
node scripts/bootstrap.mjs /path/to/target-repo --groups all
```

Optional flags:
- `--agents <list>` — agent groups to install into `.agents/plugins/agentic-specialists/` (default: `core`)
- `--no-agents` — skip installing specialist subagents
- `--no-hooks` — skip installing `.agents/hooks.json` and `.agents/scripts/session-radar.mjs`
- `--no-agents-md` — skip copying `AGENTS.md`
- `--force-agents-md` — overwrite an existing `AGENTS.md` in the target repository

### Global Communication Tone (Optional)

To apply the peer-level communication rules across all Antigravity sessions on your machine (even outside bootstrapped repos), copy the `## Communication` section from [AGENTS.md](./AGENTS.md) into `~/.gemini/config/AGENTS.md`.
