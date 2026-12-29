// web/src/home/makeFilm.ts
// Studio's Film: writes a film (its idea and any planned shots) to a folder of
// its own. Free: nothing is generated until a shot's own button is pressed.
import { api, ApiError } from "../api/client";
import type { FilmIdeaDraft, FilmShotDraft, FilmSummary } from "../api/types";
import { filmSlug } from "./slug";

export const FILM_LENGTHS = [8, 10, 15, 20, 30, 45, 60, 90, 120];

/** Makes the film and returns its folder name. `create` refuses a taken name, so a film is never written over. */
export async function makeFilm(idea: FilmIdeaDraft, shots: FilmShotDraft[] = [], name = idea.text): Promise<string> {
  const save = (slug: string) => api(`/api/films/${slug}/idea`, { method: "PUT", body: { idea, scenes: shots, create: true } }).then(() => slug);
  const taken = async (more: string[] = []) => [...(await api<FilmSummary[]>("/api/films")).map((f) => f.run), ...more];
  const slug = filmSlug(name, await taken());
  try {
    return await save(slug);
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 409 && e.detail.exists === true)) throw e;
    return save(filmSlug(name, await taken([slug])));
  }
}

// Which film each plan in a conversation was made into, so its card opens that film.
const madeKey = (plan: string) => `shard.explore.madeFilm.${plan}`;
export function madeFilm(plan: string): string | null {
  try {
    return localStorage.getItem(madeKey(plan));
  } catch {
    return null;
  }
}
export function rememberFilm(plan: string, film: string) {
  try {
    localStorage.setItem(madeKey(plan), film);
  } catch {
    // Storage blocked: the card offers to make the film again.
  }
}

// Films' "New film" opens Studio with Film chosen. Read once, so a later visit opens as usual.
let filmNext = false;
export const startWithFilm = () => {
  filmNext = true;
};
export const wantsFilm = () => filmNext;
export const clearWantsFilm = () => {
  filmNext = false;
};
