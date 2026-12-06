#!/usr/bin/env node
/**
 * Bootstrap a target repository (local or remote agent) with selected skills,
 * AGENTS.md, and the optional passive SessionStart radar hook.
 *
 * Usage:
 *   node scripts/bootstrap.mjs <target-repo> [options]
 *
 * Options:
 *   --groups <list>    Comma-separated groups or "all"
 *                      Default: standard,workflow,engineering
 *                      Available: standard, workflow, engineering, frontend, marketing, web3
 *   --no-hooks         Skip installing .agents/hooks.json and session-radar.mjs
 *   --no-agents-md     Skip copying AGENTS.md
 *   --force-agents-md  Overwrite existing AGENTS.md in target repo
 *   --list             List available groups and skills
 *   --help             Show usage help
 */

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const GROUP_PATHS = {
  standard: "skills/standard",
  workflow: "skills/workflow",
  engineering: "skills/technical/engineering",
  frontend: "skills/technical/frontend",
  marketing: "skills/technical/marketing",
  web3: "skills/technical/web3",
};

const DEFAULT_GROUPS = ["standard", "workflow", "engineering"];

function printHelp() {
  console.log(`Usage: node scripts/bootstrap.mjs <target-repo> [options]

Options:
  --groups <list>    Comma-separated groups or "all"
                     Default: ${DEFAULT_GROUPS.join(",")}
                     Available: ${Object.keys(GROUP_PATHS).join(", ")}
  --no-hooks         Skip installing .agents/hooks.json + session-radar.mjs
  --no-agents-md     Skip copying AGENTS.md
  --force-agents-md  Overwrite an existing AGENTS.md in the target repo
  --list             List available skill groups and their skills
  --help             Show this help message
`);
}

function discoverSkillsInGroup(groupName) {
  const relPath = GROUP_PATHS[groupName];
  if (!relPath) return [];
  const fullPath = join(REPO_ROOT, relPath);
  if (!existsSync(fullPath)) return [];

  return readdirSync(fullPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(fullPath, entry.name, "SKILL.md")))
    .map((entry) => ({
      name: entry.name,
      srcDir: join(fullPath, entry.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function listGroups() {
  console.log("Available skill groups:\n");
  for (const [group, relPath] of Object.entries(GROUP_PATHS)) {
    const skills = discoverSkillsInGroup(group);
    const names = skills.length > 0 ? skills.map((s) => s.name).join(", ") : "(none yet)";
    console.log(`  ${group.padEnd(13)} (${relPath}) -> ${names}`);
  }
}

function parseArgs(argv) {
  const opts = {
    target: null,
    groups: DEFAULT_GROUPS,
    hooks: true,
    agentsMd: true,
    forceAgentsMd: false,
    list: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--list") {
      opts.list = true;
    } else if (arg === "--no-hooks") {
      opts.hooks = false;
    } else if (arg === "--no-agents-md") {
      opts.agentsMd = false;
    } else if (arg === "--force-agents-md") {
      opts.forceAgentsMd = true;
    } else if (arg === "--groups") {
      const raw = argv[++i];
      if (!raw) throw new Error("--groups requires a value");
      opts.groups =
        raw === "all"
          ? Object.keys(GROUP_PATHS)
          : raw.split(",").map((g) => g.trim()).filter(Boolean);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!opts.target) {
      opts.target = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.list) {
    listGroups();
    return;
  }

  if (!opts.target) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  const unknownGroups = opts.groups.filter((g) => !(g in GROUP_PATHS));
  if (unknownGroups.length > 0) {
    console.error(`Unknown group(s): ${unknownGroups.join(", ")}`);
    console.error(`Available groups: ${Object.keys(GROUP_PATHS).join(", ")}`);
    process.exitCode = 1;
    return;
  }

  const targetRoot = resolve(opts.target);
  const targetAgentsDir = join(targetRoot, ".agents");
  const targetSkillsDir = join(targetAgentsDir, "skills");

  mkdirSync(targetSkillsDir, { recursive: true });

  const copiedSkills = [];
  for (const group of opts.groups) {
    const skills = discoverSkillsInGroup(group);
    for (const skill of skills) {
      const destDir = join(targetSkillsDir, skill.name);
      cpSync(skill.srcDir, destDir, { recursive: true, force: true });
      copiedSkills.push(`${group}/${skill.name}`);
    }
  }

  if (opts.hooks) {
    const targetScriptsDir = join(targetAgentsDir, "scripts");
    mkdirSync(targetScriptsDir, { recursive: true });
    cpSync(
      join(REPO_ROOT, "scripts", "session-radar.mjs"),
      join(targetScriptsDir, "session-radar.mjs"),
      { force: true }
    );

    const hooksConfig = {
      "session-knowledge-radar": {
        SessionStart: [
          {
            type: "command",
            command: "node ./scripts/session-radar.mjs",
            timeout: 5,
          },
        ],
      },
    };
    writeFileSync(
      join(targetAgentsDir, "hooks.json"),
      `${JSON.stringify(hooksConfig, null, 2)}\n`,
      "utf8"
    );
  }

  let agentsStatus = "skipped (--no-agents-md)";
  if (opts.agentsMd) {
    const targetAgentsMd = join(targetRoot, "AGENTS.md");
    if (!existsSync(targetAgentsMd) || opts.forceAgentsMd) {
      cpSync(join(REPO_ROOT, "AGENTS.md"), targetAgentsMd, { force: true });
      agentsStatus = "installed";
    } else {
      agentsStatus = "already exists (left untouched; pass --force-agents-md to overwrite)";
    }
  }

  console.log(`Bootstrapped ${targetRoot}`);
  console.log(`  Skills (${copiedSkills.length}): ${copiedSkills.join(", ") || "(none)"}`);
  console.log(`  Hooks:     ${opts.hooks ? "installed (.agents/hooks.json + .agents/scripts/session-radar.mjs)" : "skipped"}`);
  console.log(`  AGENTS.md: ${agentsStatus}`);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
