#!/usr/bin/env node
/**
 * Bootstrap a target repository (local or remote agent) with selected skills,
 * composable specialist agents, AGENTS.md, and the optional passive SessionStart radar hook.
 *
 * Usage:
 *   node scripts/bootstrap.mjs <target-repo> [options]
 *
 * Options:
 *   --groups <list>    Comma-separated skill groups or "all"
 *                      Default: standard,workflow,engineering
 *                      Available: standard, workflow, engineering, frontend, marketing, web3
 *   --agents <list>    Comma-separated agent groups or "all"
 *                      Default: core
 *                      Available: core
 *   --no-agents        Skip installing specialist subagents plugin
 *   --no-hooks         Skip installing .agents/hooks.json and session-radar.mjs
 *   --no-agents-md     Skip copying AGENTS.md
 *   --force-agents-md  Overwrite existing AGENTS.md in target repo
 *   --list             List available skill and agent groups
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

const AGENT_GROUP_PATHS = {
  core: "agents/core",
};

const DEFAULT_GROUPS = ["standard", "workflow", "engineering"];
const DEFAULT_AGENT_GROUPS = ["core"];

function printHelp() {
  console.log(`Usage: node scripts/bootstrap.mjs <target-repo> [options]

Options:
  --groups <list>    Comma-separated skill groups or "all"
                     Default: ${DEFAULT_GROUPS.join(",")}
                     Available: ${Object.keys(GROUP_PATHS).join(", ")}
  --agents <list>    Comma-separated agent groups or "all"
                     Default: ${DEFAULT_AGENT_GROUPS.join(",")}
                     Available: ${Object.keys(AGENT_GROUP_PATHS).join(", ")}
  --no-agents        Skip installing .agents/plugins/agentic-specialists/
  --no-hooks         Skip installing .agents/hooks.json + session-radar.mjs
  --no-agents-md     Skip copying AGENTS.md
  --force-agents-md  Overwrite an existing AGENTS.md in the target repo
  --list             List available skill and agent groups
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

function discoverAgentsInGroup(groupName) {
  const relPath = AGENT_GROUP_PATHS[groupName];
  if (!relPath) return [];
  const fullPath = join(REPO_ROOT, relPath);
  if (!existsSync(fullPath)) return [];

  return readdirSync(fullPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && !entry.name.startsWith("_"))
    .map((entry) => ({
      name: entry.name.replace(/\.md$/, ""),
      fileName: entry.name,
      srcFile: join(fullPath, entry.name),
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

  console.log("\nAvailable agent groups:\n");
  for (const [group, relPath] of Object.entries(AGENT_GROUP_PATHS)) {
    const agents = discoverAgentsInGroup(group);
    const names = agents.length > 0 ? agents.map((a) => a.name).join(", ") : "(none yet)";
    console.log(`  ${group.padEnd(13)} (${relPath}) -> ${names}`);
  }
}

function parseArgs(argv) {
  const opts = {
    target: null,
    groups: DEFAULT_GROUPS,
    agentGroups: DEFAULT_AGENT_GROUPS,
    installAgents: true,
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
    } else if (arg === "--no-agents") {
      opts.installAgents = false;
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
    } else if (arg === "--agents") {
      const raw = argv[++i];
      if (!raw) throw new Error("--agents requires a value");
      opts.installAgents = true;
      opts.agentGroups =
        raw === "all"
          ? Object.keys(AGENT_GROUP_PATHS)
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
    console.error(`Unknown skill group(s): ${unknownGroups.join(", ")}`);
    console.error(`Available skill groups: ${Object.keys(GROUP_PATHS).join(", ")}`);
    process.exitCode = 1;
    return;
  }

  if (opts.installAgents) {
    const unknownAgentGroups = opts.agentGroups.filter((g) => !(g in AGENT_GROUP_PATHS));
    if (unknownAgentGroups.length > 0) {
      console.error(`Unknown agent group(s): ${unknownAgentGroups.join(", ")}`);
      console.error(`Available agent groups: ${Object.keys(AGENT_GROUP_PATHS).join(", ")}`);
      process.exitCode = 1;
      return;
    }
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

  const copiedAgents = [];
  if (opts.installAgents) {
    const pluginDir = join(targetAgentsDir, "plugins", "agentic-specialists");
    const pluginAgentsDir = join(pluginDir, "agents");
    mkdirSync(pluginAgentsDir, { recursive: true });

    const pluginManifest = {
      name: "agentic-specialists",
      displayName: "Agentic Specialists",
      version: "1.0.0",
      description: "Composable core specialist subagents for multi-session engineering workflows.",
    };
    writeFileSync(
      join(pluginDir, "plugin.json"),
      `${JSON.stringify(pluginManifest, null, 2)}\n`,
      "utf8"
    );

    for (const group of opts.agentGroups) {
      const agents = discoverAgentsInGroup(group);
      for (const agent of agents) {
        cpSync(agent.srcFile, join(pluginAgentsDir, agent.fileName), { force: true });
        copiedAgents.push(`${group}/${agent.name}`);
      }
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

  let agentsMdStatus = "skipped (--no-agents-md)";
  if (opts.agentsMd) {
    const targetAgentsMd = join(targetRoot, "AGENTS.md");
    if (!existsSync(targetAgentsMd) || opts.forceAgentsMd) {
      cpSync(join(REPO_ROOT, "AGENTS.md"), targetAgentsMd, { force: true });
      agentsMdStatus = "installed";
    } else {
      agentsMdStatus = "already exists (left untouched; pass --force-agents-md to overwrite)";
    }
  }

  console.log(`Bootstrapped ${targetRoot}`);
  console.log(`  Skills (${copiedSkills.length}): ${copiedSkills.join(", ") || "(none)"}`);
  console.log(
    `  Agents (${copiedAgents.length}): ${
      opts.installAgents ? copiedAgents.join(", ") || "(none)" : "skipped (--no-agents)"
    }`
  );
  console.log(`  Hooks:     ${opts.hooks ? "installed (.agents/hooks.json + .agents/scripts/session-radar.mjs)" : "skipped"}`);
  console.log(`  AGENTS.md: ${agentsMdStatus}`);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
