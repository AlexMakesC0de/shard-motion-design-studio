#!/usr/bin/env node
// Install the skill into every agent host that can read it, plus put `kie` on
// PATH (two small launchers on Windows). Links, not copies: editing the skill here must change what every
// agent sees, or the three hosts drift and you debug a stale copy.
//
//   node install.mjs            # install everywhere detected
//   node install.mjs --dry-run  # show what would happen
//   node install.mjs --uninstall
//   node install.mjs --no-mcp   # skip registering the MCP server

import { existsSync, mkdirSync, lstatSync, symlinkSync, unlinkSync, readlinkSync, chmodSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { serverCommand, applyClaude, applyCodex, claudeConfigs } from "./mcp/register.mjs";
import { linkFolder, listSkills } from "./cli/core/skills.mjs";
import { kieLaunchers } from "./cli/lib/launchers.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const CLI_SRC = join(ROOT, "cli", "kie.mjs");

const argv = new Set(process.argv.slice(2));
const DRY = argv.has("--dry-run");
const UNINSTALL = argv.has("--uninstall");
const WINDOWS = process.platform === "win32";

const HOSTS = [
  { name: "Claude Code", dir: join(homedir(), ".claude", "skills"), needsParent: true },
  { name: "Codex", dir: join(homedir(), ".codex", "skills"), needsParent: true },
  { name: "Kimi", dir: join(homedir(), ".kimi", "skills"), needsParent: false },
];

const BIN_DIRS = [join(homedir(), ".local", "bin"), join(homedir(), "bin")];

let changed = 0;
const log = (s) => console.log(s);

function linkInto(dir, name, target, hostName, link = symlinkSync) {
  const dest = join(dir, name);

  if (UNINSTALL) {
    if (existsSync(dest) && lstatSync(dest).isSymbolicLink()) {
      if (!DRY) unlinkSync(dest);
      changed += 1;
      log(`  removed  ${dest}`);
    }
    return;
  }

  if (existsSync(dest)) {
    const isLink = lstatSync(dest).isSymbolicLink();
    if (isLink && resolve(dir, readlinkSync(dest)) === resolve(target)) {
      log(`  ok       ${hostName}: already linked`);
      return;
    }
    if (!isLink) {
      log(`  SKIP     ${dest} exists and is not a symlink — move it aside first.`);
      return;
    }
    if (!DRY) unlinkSync(dest);
  }

  if (!DRY) {
    mkdirSync(dir, { recursive: true });
    link(target, dest);
  }
  changed += 1;
  log(`  linked   ${hostName}: ${dest}`);
}

/** Windows starts these by name, where a link to a .mjs file would only open it. */
function writeLaunchers(dir) {
  for (const { name, mark, text } of kieLaunchers(dir, CLI_SRC)) {
    const dest = join(dir, name);
    const now = existsSync(dest) ? readFileSync(dest, "utf8") : null;
    if (now !== null && !now.startsWith(mark)) {
      if (!UNINSTALL) log(`  SKIP     ${dest} exists and is not Shard's; move it aside first.`);
      continue;
    }
    if (UNINSTALL ? now === null : now === text) {
      if (!UNINSTALL) log(`  ok       ${name}: already installed`);
      continue;
    }
    if (!DRY) UNINSTALL ? unlinkSync(dest) : writeFileSync(dest, text);
    changed += 1;
    log(UNINSTALL ? `  removed  ${dest}` : `  wrote    kie: ${dest}`);
  }
}

log(`${UNINSTALL ? "Uninstalling" : "Installing"} Shard${DRY ? " (dry run)" : ""}\n`);

log("skills");
let installedAny = false;
for (const host of HOSTS) {
  const parent = dirname(host.dir);
  // Only create a skills dir for a host that actually exists on this machine --
  // otherwise every install invents ~/.kimi for someone who does not use Kimi.
  if (host.needsParent && !existsSync(parent) && !UNINSTALL) {
    log(`  skip     ${host.name}: ${parent} not found (host not installed)`);
    continue;
  }
  if (!host.needsParent && !existsSync(parent) && !existsSync(host.dir) && !UNINSTALL) {
    log(`  skip     ${host.name}: ${parent} not found (host not installed)`);
    continue;
  }
  // Every skill in the library, so each runs as /<name>.
  for (const skill of listSkills()) linkInto(host.dir, skill.name, skill.path, `${host.name} /${skill.name}`, linkFolder);
  installedAny = true;
}

log("\ncli");
if (!UNINSTALL && !DRY) chmodSync(CLI_SRC, 0o755);
const binDir = BIN_DIRS.find((d) => existsSync(d)) ?? BIN_DIRS[0];
if (!existsSync(binDir) && !UNINSTALL) {
  if (!DRY) mkdirSync(binDir, { recursive: true });
  log(`  created  ${binDir}`);
}
if (WINDOWS) writeLaunchers(binDir);
else linkInto(binDir, "kie", CLI_SRC, "kie");

if (!UNINSTALL) {
  const onPath = (process.env.PATH ?? "").split(delimiter).includes(binDir);
  if (!onPath) {
    if (WINDOWS) {
      log(`\n  ! ${binDir} is not on your PATH. Search Start for "environment variables", edit Path for your account and add it.`);
    } else {
      log(`\n  ! ${binDir} is not on your PATH. Add this to ~/.zshrc:`);
      log(`      export PATH="${binDir}:$PATH"`);
    }
  }

  const hasKey = existsSync(join(ROOT, ".env"))
    || ["kie", "wavespeed", "openrouter"].some((name) => process.env[`${name.toUpperCase()}_API_KEY`] || existsSync(join(homedir(), ".config", name, "key")));
  if (!hasKey) {
    log(`\n  ! No provider key found. Start with kie.ai, and add OpenRouter for Seedance, which film scenes use. ${WINDOWS ? "Paste it in the studio, under Settings." : "Store it once, readable only by you:"}`);
    if (!WINDOWS) log(`      mkdir -p ~/.config/kie && printf '%s' 'YOUR_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key`);
    log(`    Get one at https://kie.ai/api-key. Never pass it as a CLI flag.`);
    log(`    Adding WaveSpeed too gives the best experience: see docs/setup.md.`);
  }
}

// MCP server: Claude Code at user scope, Codex in a marked block of
// ~/.codex/config.toml. Only our own entries are ever added, changed or removed.
if (!argv.has("--no-mcp")) {
  log("\nmcp server");
  const want = serverCommand(ROOT);
  if (!UNINSTALL && !existsSync(join(ROOT, "mcp", "node_modules", "@modelcontextprotocol", "sdk"))) {
    if (DRY) {
      log("  would run npm install in mcp/");
    } else {
      // npm is a .cmd file on Windows, which only starts through a shell.
      const win = process.platform === "win32";
      const r = spawnSync(win ? "npm install" : "npm", win ? [] : ["install"], { cwd: join(ROOT, "mcp"), stdio: "inherit", shell: win });
      log(r.status === 0 ? "  installed mcp/ dependencies" : "  FAIL     npm install in mcp/; run it by hand: npm --prefix mcp install");
    }
  }

  const say = {
    add: DRY ? "would add" : "added",
    update: DRY ? "would update (node path changed)" : "updated (node path changed)",
    remove: DRY ? "would remove" : "removed",
    none: "ok, nothing to change",
    conflict: "SKIP: a motion-design entry exists that is not ours; left alone",
    conflictCodex: "SKIP: our marked block in config.toml contains other settings; move them outside the markers, then run again",
    skip: "skip",
    failed: "FAIL: the claude CLI returned an error",
  };
  // Each Claude profile keeps its own user-scope servers, so register in every one.
  for (const configDir of claudeConfigs()) {
    const c = applyClaude(want, { uninstall: UNINSTALL, dryRun: DRY, configDir });
    if (["add", "update", "remove"].includes(c.action)) changed += 1;
    log(`  Claude Code${configDir ? ` (${basename(configDir)})` : ""}: ${say[c.action]}${c.reason ? ` (${c.reason})` : ""}`);
  }

  const codexDir = join(homedir(), ".codex");
  if (existsSync(codexDir)) {
    const x = applyCodex(join(codexDir, "config.toml"), want, { uninstall: UNINSTALL, dryRun: DRY });
    if (["add", "update", "remove"].includes(x.action)) changed += 1;
    log(`  Codex:       ${say[x.action === "conflict" ? "conflictCodex" : x.action]}${x.backup ? ` (backup ${x.backup})` : ""}`);
  } else {
    log("  Codex:       skip (~/.codex not found)");
  }
}

log(
  `\n${changed} change(s)${DRY ? " (dry run — nothing written)" : ""}.` +
    (UNINSTALL || DRY ? "" : `\nNext: kie doctor`),
);

if (!installedAny && !UNINSTALL) {
  log(`\nNo agent hosts detected. The CLI still works standalone.`);
}
