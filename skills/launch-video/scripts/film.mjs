#!/usr/bin/env node
// Checks a film.json and renders it with Shard's templates. No API key, no paid calls.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const REPO = "https://github.com/AlexMakesC0de/shard-motion-design-studio.git";
const HOME = process.env.SHARD_LAUNCH_VIDEO_DIR || join(homedir(), ".shard", "launch-video");
const RATIOS = ["16:9", "9:16", "1:1", "4:5"];
const TRANSITIONS = ["dots", "circle", "pixels"];
const IMAGES = [".png", ".jpg", ".jpeg", ".webp", ".svg"];
const HELP = `node film.mjs film.json [--check] [--stills DIR] [--out film.mp4] [--ratio ${RATIOS.join("|")}] [--music FILE] [--update]`;

const words = (text) => text.toLowerCase().split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);

/** Every problem in the film, each naming its scene. `base` is the folder its file paths start from. */
export function problems(film, base = ".") {
  const found = [];
  const file = (path, where) => {
    if (typeof path !== "string" || !IMAGES.includes(extname(path).toLowerCase())) return found.push(`${where} must be a ${IMAGES.join(", ")} file`);
    if (!existsSync(resolve(base, path))) found.push(`${where}: no such file: ${path}`);
  };
  const choice = (value, options, where) => {
    if (value !== undefined && !options.includes(value)) found.push(`${where} must be one of: ${options.join(", ")}`);
  };
  const lines = (scene, at, max) => {
    if (!Array.isArray(scene.lines) || !scene.lines.length || scene.lines.some((l) => typeof l !== "string" || !l.trim())) return found.push(`${at}: lines must be a list of text`);
    if (scene.lines.length > max) found.push(`${at}: use ${max} lines or fewer`);
    for (const line of scene.lines) if (line.length > 40) found.push(`${at}: "${line}" is ${line.length} characters, keep a line to 40`);
  };
  const types = {
    highlight(s, at) {
      lines(s, at, 4);
      choice(s.mark, ["highlight", "underline"], `${at}: mark`);
      const wanted = words(String(s.highlight ?? ""));
      const has = (line) => words(String(line)).some((_, i, all) => wanted.every((w, j) => all[i + j] === w));
      if (!wanted.length) found.push(`${at}: highlight is missing, copy a phrase from one of the lines`);
      else if (Array.isArray(s.lines) && !s.lines.some(has)) found.push(`${at}: highlight "${s.highlight}" is not in any one line`);
    },
    focus(s, at) {
      lines(s, at, 4);
      choice(s.effect, ["blur", "color"], `${at}: effect`);
    },
    stack(s, at) {
      lines(s, at, 3);
      choice(s.bar, ["first", "middle", "last"], `${at}: bar`);
    },
    numbers(s, at) {
      if (!Array.isArray(s.stats) || !s.stats.length) return found.push(`${at}: stats must be a list of { label, value }`);
      if (s.stats.length > 4) found.push(`${at}: use 4 stats or fewer`);
      for (const stat of s.stats) if (typeof stat?.label !== "string" || typeof stat?.value !== "number") found.push(`${at}: each stat needs a label and a number as its value`);
    },
    screens(s, at) {
      if (!Array.isArray(s.steps) || !s.steps.length) return found.push(`${at}: steps must be a list of { image, caption }`);
      s.steps.forEach((step, i) => file(step?.image, `${at}, step ${i + 1}: image`));
      choice(s.frameStyle, ["browser", "phone", "none"], `${at}: frameStyle`);
    },
    logo(s, at) {
      if (typeof s.wordmark !== "string" || !s.wordmark.trim()) found.push(`${at}: wordmark is missing`);
      if (s.logo) file(s.logo, `${at}: logo`);
      choice(s.background, ["gradient", "solid"], `${at}: background`);
    },
  };

  for (const [name, value] of Object.entries(film?.brand?.colors ?? {})) {
    if (!/^#[0-9a-f]{6}$/i.test(value)) found.push(`brand.colors.${name} must look like #6E56CF`);
  }
  choice(film?.transition, TRANSITIONS, "transition");
  if (!Array.isArray(film?.scenes) || !film.scenes.length) return [...found, "scenes must be a list with at least one scene"];
  if (film.scenes.length > 20) found.push("use 20 scenes or fewer");
  film.scenes.forEach((scene, i) => {
    const at = `scene ${i + 1} (${scene?.type ?? "no type"})`;
    if (!Object.hasOwn(types, scene?.type ?? "")) return found.push(`${at}: type must be one of: ${Object.keys(types).join(", ")}`);
    types[scene.type](scene, at);
    choice(scene.tone, ["plain", "accent"], `${at}: tone`);
    choice(scene.transition, TRANSITIONS, `${at}: transition`);
    if (scene.seconds !== undefined && !(scene.seconds >= 1 && scene.seconds <= 15)) found.push(`${at}: seconds must be 1 to 15`);
  });
  return found;
}

/** The film with its picture paths made absolute, since the renderer runs in another folder. */
function withRealPaths(film, base) {
  const abs = (path) => (isAbsolute(path) ? path : resolve(base, path));
  return {
    ...film,
    scenes: film.scenes.map((s) => ({
      ...s,
      ...(s.logo ? { logo: abs(s.logo) } : {}),
      ...(s.steps ? { steps: s.steps.map((step) => ({ ...step, image: abs(step.image) })) } : {}),
    })),
  };
}

function run(bin, args, options = {}) {
  // npm is a .cmd file on Windows, which only starts through a shell. Its arguments are fixed text.
  const shell = bin === "npm" && process.platform === "win32";
  const r = spawnSync(shell ? [bin, ...args].join(" ") : bin, shell ? [] : args, { stdio: ["ignore", "inherit", "inherit"], shell, ...options });
  if (r.error?.code === "ENOENT") throw new Error(`${bin} is not installed.`);
  if (r.status !== 0) throw new Error(`${bin} ${args[0]} failed. Run the same command again to carry on.`);
}

/** The Shard folder to render with: the checkout this skill sits in, or a copy of the renderer in HOME. */
function renderer({ update }) {
  const here = resolve(dirname(realpathSync(fileURLToPath(import.meta.url))), "..", "..", "..");
  const inside = existsSync(join(here, "render", "src", "templates", "LaunchFilm.tsx"));
  const root = inside ? here : HOME;
  if (!inside) {
    if (!existsSync(join(root, ".git"))) {
      console.log(`Getting Shard's renderer into ${root} (once).`);
      mkdirSync(dirname(root), { recursive: true });
      run("git", ["clone", "--quiet", "--depth", "1", "--filter=blob:none", "--sparse", process.env.SHARD_REPO || REPO, root]);
    } else if (update) {
      run("git", ["-C", root, "pull", "--quiet", "--ff-only"]);
    }
    run("git", ["-C", root, "sparse-checkout", "set", "render", "cli", "brand"]);
  }
  const stamp = join(root, "render", "node_modules", ".package-lock.json");
  if (!existsSync(stamp) || (update && !inside)) {
    console.log("Installing the renderer's packages (once, a few minutes).");
    run("npm", ["ci", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: join(root, "render") });
  }
  return root;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      check: { type: "boolean" },
      stills: { type: "string" },
      out: { type: "string" },
      ratio: { type: "string", default: "16:9" },
      music: { type: "string" },
      update: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help || !positionals[0]) return console.log(HELP);
  if (!RATIOS.includes(values.ratio)) throw new Error(`--ratio must be one of: ${RATIOS.join(", ")}`);
  if (values.music && !existsSync(values.music)) throw new Error(`No such music file: ${values.music}`);

  const path = resolve(positionals[0]);
  if (!existsSync(path)) throw new Error(`No such file: ${path}`);
  let film;
  try {
    film = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    throw new Error(`${path} is not valid JSON: ${e.message}`);
  }
  const found = problems(film, dirname(path));
  if (found.length) throw new Error(`Fix these in ${path}:\n${found.map((p) => `  - ${p}`).join("\n")}`);
  if (values.check) return console.log(`${film.scenes.length} scenes, ready to render.`);

  const root = renderer(values);
  const { render } = await import(pathToFileURL(join(root, "cli", "lib", "render.mjs")));
  const propsPath = join(root, "render", "node_modules", ".cache", "launch-film.json");
  mkdirSync(dirname(propsPath), { recursive: true });
  writeFileSync(propsPath, JSON.stringify(withRealPaths(film, dirname(path))));

  const shared = { template: "launch-film", propsPath, ratio: values.ratio };
  if (values.stills) {
    const dir = resolve(values.stills);
    mkdirSync(dir, { recursive: true });
    console.log("Drawing one picture per scene.");
    await render({ ...shared, template: "launch-film-stills", out: dir, pictures: film.scenes.length });
    return console.log(film.scenes.map((s, i) => `scene ${i + 1} (${s.type}): ${join(dir, `element-${String(i).padStart(String(film.scenes.length - 1).length, "0")}.png`)}`).join("\n"));
  }
  const out = resolve(values.out ?? "launch.mp4");
  if (extname(out).toLowerCase() !== ".mp4") throw new Error("--out must end in .mp4");
  mkdirSync(dirname(out), { recursive: true });
  console.log("Rendering the film.");
  await render({ ...shared, out, music: values.music ? resolve(values.music) : undefined });
  console.log(out);
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
