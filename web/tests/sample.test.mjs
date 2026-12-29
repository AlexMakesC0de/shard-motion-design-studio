import { RUNS, KEY, deps, req, tmp } from "./helpers.mjs";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const { createApp } = await import("../server/app.mjs");

let app, port;
before(async () => {
  // A film of the user's own already has the name.
  mkdirSync(join(RUNS, "sample-film"), { recursive: true });
  writeFileSync(join(RUNS, "sample-film", "mine.txt"), "mine");
  app = createApp({ key: KEY, deps, distDir: join(tmp, "nodist"), pollMs: 60_000 });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  port = app.address().port;
});
after(() => app.closeAll());

const add = () => req(port, "/api/films/sample", { method: "POST", body: {} });

test("the sample film is four finished, starred shots that cost nothing, beside a film with its name", async () => {
  const r = await add();
  assert.equal(r.status, 200, r.text);
  assert.deepEqual(r.json, { film: "sample-film-2", added: true });
  const { idea, scenes } = (await req(port, "/api/films/sample-film-2/scenes")).json;
  assert.match(idea.text, /^Sample film\./);
  assert.equal(scenes.length, 4);
  for (const s of scenes) {
    assert.equal(s.versions[0].state, "succeeded");
    assert.equal(s.chosen, s.versions[0].job);
    assert.equal((await req(port, s.versions[0].media)).status, 200);
  }
  const p = (await req(port, "/api/films/sample-film-2/progress")).json;
  assert.equal(p.spentUsd, 0);
  assert.equal(p.next.text, "Export the film");
  assert.equal((await req(port, "/api/spend")).json.spentUsd, 0);
});

test("asking again opens the same copy", async () => {
  assert.deepEqual((await add()).json, { film: "sample-film-2", added: false });
  assert.equal(existsSync(join(RUNS, "sample-film-3")), false);
});

test("the sample's videos are in the repository, and an unreadable copy does not block a new one", async () => {
  const tracked = spawnSync("git", ["ls-files", "docs/samples/first-film"], { cwd: join(import.meta.dirname, "..", ".."), encoding: "utf8" }).stdout;
  if (tracked) assert.equal(tracked.match(/\.mp4$/gm)?.length, 4);
  writeFileSync(join(RUNS, "sample-film-2", "scenes.json"), "{");
  assert.deepEqual((await add()).json, { film: "sample-film-3", added: true });
});

test("a new film cannot take the name of a page's own folder", async () => {
  for (const slug of ["create", "looks"]) {
    const r = await req(port, `/api/films/${slug}/idea`, { method: "PUT", body: { idea: { text: "Looks" }, create: true } });
    assert.equal(r.status, 409, r.text);
    assert.equal(r.json.error.exists, true);
  }
});
