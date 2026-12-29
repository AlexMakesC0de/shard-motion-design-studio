import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSkill } from "../cli/core/skills.mjs";
import { problems } from "../skills/launch-video/scripts/film.mjs";

const root = join(import.meta.dirname, "..");
const dir = join(root, "skills", "launch-video");
const scenesDoc = readFileSync(join(dir, "references", "scenes.md"), "utf8");
const template = readFileSync(join(root, "render", "src", "templates", "LaunchFilm.tsx"), "utf8");
const screenshot = join(root, "docs", "images", "product", "video.jpg");
const oneOf = (scene) => problems({ scenes: [scene] });

test("the skill names itself, says when to use it and links to files that exist", () => {
  const text = readFileSync(join(dir, "SKILL.md"), "utf8");
  const { meta, body } = parseSkill(text);
  assert.equal(meta.name, "launch-video");
  assert.match(meta.description, /launch video/);
  for (const [, link] of body.matchAll(/\]\((references\/[^)]+)\)/g)) assert.ok(readFileSync(join(dir, link)));
});

test("the documented example is a film the script accepts", () => {
  const example = JSON.parse(scenesDoc.match(/```json\n([\s\S]*?)```/)[1]);
  assert.deepEqual(problems(example), []);
});

test("the template, the script and the document know the same scene types", () => {
  const inTemplate = [...template.matchAll(/\(\{ type: "(\w+)" \}/g)].map((m) => m[1]);
  const inDoc = [...scenesDoc.split("## Types")[1].matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]);
  const [message] = oneOf({ type: "nope" });
  assert.ok(inTemplate.length > 0);
  assert.deepEqual(inDoc, inTemplate);
  assert.deepEqual(message.split("one of: ")[1].split(", "), inTemplate);
});

test("a scene of every type passes", () => {
  const scenes = [
    { type: "highlight", lines: ["Know the price, first"], highlight: "The price", mark: "underline" },
    { type: "focus", lines: ["Calm"], effect: "color", tone: "plain", transition: "circle", seconds: 3 },
    { type: "stack", lines: ["Plan", "Film"], bar: "last" },
    { type: "numbers", stats: [{ label: "Cost", value: 4.48 }] },
    { type: "screens", steps: [{ image: screenshot }], frameStyle: "none" },
    { type: "logo", wordmark: "Shard", background: "solid" },
  ];
  assert.deepEqual(problems({ scenes }), []);
});

test("each mistake is named with its scene", () => {
  const cases = [
    [{ type: "highlight", lines: ["Know the price"], highlight: "the cost" }, /scene 1 \(highlight\): highlight "the cost" is not in any one line/],
    [{ type: "highlight", lines: ["Know the price"] }, /highlight is missing/],
    [{ type: "focus", lines: "Know" }, /lines must be a list of text/],
    [{ type: "focus", lines: ["a".repeat(41)] }, /41 characters/],
    [{ type: "stack", lines: ["a", "b", "c", "d"] }, /3 lines or fewer/],
    [{ type: "numbers", stats: [{ label: "Cost", value: "4" }] }, /a number as its value/],
    [{ type: "screens", steps: [{ image: "missing.png" }] }, /no such file: missing\.png/],
    [{ type: "screens", steps: [{ image: "clip.mp4" }] }, /image must be a/],
    [{ type: "logo" }, /wordmark is missing/],
    [{ type: "focus", lines: ["a"], seconds: 40 }, /seconds must be 1 to 15/],
    [{ type: "focus", lines: ["a"], transition: "wipe" }, /transition must be one of: dots, circle, pixels/],
    [{ type: "constructor" }, /type must be one of/],
  ];
  for (const [scene, message] of cases) assert.match(oneOf(scene).join("\n"), message);
  assert.match(problems({ brand: { colors: { accent: "red" } }, scenes: [{ type: "logo", wordmark: "S" }] }).join("\n"), /brand\.colors\.accent/);
  assert.match(problems({}).join("\n"), /at least one scene/);
  assert.match(problems(null).join("\n"), /at least one scene/);
});
