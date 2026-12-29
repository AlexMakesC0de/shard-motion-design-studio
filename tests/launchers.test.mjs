import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { spawnSync } from "node:child_process";
import { kieLaunchers } from "../cli/lib/launchers.mjs";
import { runClaude } from "../mcp/register.mjs";

const WINDOWS = process.platform === "win32";

test("kie.cmd leaves an accented user folder out of the file, and switches to UTF-8 when it cannot", () => {
  const near = kieLaunchers("C:\\Users\\Jörg\\.local\\bin", "C:\\Users\\Jörg\\shard\\cli\\kie.mjs")[0].text;
  assert.equal(near, '@rem Shard\r\n@node "%~dp0..\\..\\shard\\cli\\kie.mjs" %*\r\n');
  const far = kieLaunchers("C:\\Users\\ann\\bin", "D:\\Köln 100%\\cli\\kie.mjs")[0].text;
  assert.equal(far, '@rem Shard\r\n@chcp 65001 >nul\r\n@node "D:\\Köln 100%%\\cli\\kie.mjs" %*\r\n');
});

test("kie.cmd runs the tool from an accented folder with its arguments", { skip: !WINDOWS && "Windows only" }, () => {
  const root = mkdtempSync(join(tmpdir(), "Jörg ü-"));
  try {
    const bin = join(root, "bin");
    const cli = join(root, "Köln repo", "kie.mjs");
    mkdirSync(bin);
    mkdirSync(join(root, "Köln repo"));
    writeFileSync(cli, "console.log(JSON.stringify(process.argv.slice(2)))");
    for (const f of kieLaunchers(bin, cli)) writeFileSync(join(bin, f.name), f.text);
    const r = spawnSync('kie "a b" --help', { shell: true, encoding: "utf8", env: { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` } });
    assert.equal(r.stdout.trim(), '["a b","--help"]', r.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a claude.cmd that npm installed is found and gets its arguments", { skip: !WINDOWS && "Windows only" }, () => {
  const dir = mkdtempSync(join(tmpdir(), "claude cmd-"));
  const old = process.env.PATH;
  try {
    process.env.PATH = dir;
    assert.deepEqual(runClaude(["mcp", "get", "x"]), { missing: true });
    writeFileSync(join(dir, "args.mjs"), "console.log(JSON.stringify(process.argv.slice(2)))");
    writeFileSync(join(dir, "claude.cmd"), `@"${process.execPath}" "%~dp0args.mjs" %*\r\n`);
    const r = runClaude(["mcp", "add", "--", "C:\\Program Files\\node.exe", "C:\\a b\\server.mjs"]);
    assert.equal(r.status, 0);
    assert.deepEqual(JSON.parse(r.stdout), ["mcp", "add", "--", "C:\\Program Files\\node.exe", "C:\\a b\\server.mjs"]);
  } finally {
    process.env.PATH = old;
    rmSync(dir, { recursive: true, force: true });
  }
});
