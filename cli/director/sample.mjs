// The sample film: four finished shots cut from Shard's own trailer, so the
// studio can be tried with no key. Its takes have no job records, so nothing
// here counts as spend. A copy is made in runs/ and is an ordinary film.
import { copyFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { insertScene, readScenes, saveIdea } from "./scenes.mjs";
import { emptyCards } from "./mentions.mjs";
import { REPO_ROOT, runDir } from "../lib/run.mjs";

export const SAMPLE_DIR = join(REPO_ROOT, "docs", "samples", "first-film");
const NAME = "sample-film";
const jobOf = (shot) => `sample-${shot.file.replace(/\.mp4$/, "")}`;

/** Adds the sample film and returns { film, added }. A sample already in runs/ is reused, and a film of yours is never written over. */
export function addSampleFilm() {
  const { idea, madeAt, prompt, shots } = JSON.parse(readFileSync(join(SAMPLE_DIR, "film.json"), "utf8"));
  const isSample = (film) => {
    try {
      return readScenes(film).scenes.some((s) => s.versions.some((v) => v.job === jobOf(shots[0])));
    } catch {
      return false; // unreadable: leave it alone and use the next name
    }
  };
  let film = NAME;
  for (let n = 2; existsSync(runDir(film, { create: false })); n += 1) {
    if (isSample(film)) return { film, added: false };
    film = `${NAME}-${n}`;
  }
  saveIdea(film, idea, { create: true });
  const dir = runDir(film);
  try {
    for (const shot of shots) {
      insertScene(film, () => {
        copyFileSync(join(SAMPLE_DIR, shot.file), join(dir, shot.file));
        const job = jobOf(shot);
        return {
          title: shot.title,
          durationS: shot.durationS,
          ratio: idea.ratio,
          refs: [],
          cards: { ...emptyCards(), ...shot.cards },
          versions: [{ job, kind: "draft", resolution: "480p", prompt, createdAt: madeAt, file: shot.file }],
          chosen: job,
        };
      });
    }
  } catch (err) {
    rmSync(dir, { recursive: true, force: true }); // the folder made just now
    throw err;
  }
  return { film, added: true };
}
