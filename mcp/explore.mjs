// Explore's cinema studio: the chat plans a take and fills the prompt bar;
// the user presses Generate. propose_film plans a whole film the user can make
// with one press, for free. propose_take is the tool the chat uses to
// hand a take's plan over. It is free: it checks the plan against the catalog,
// the menu, the looks and the Library, prices it with core's estimate, and
// spends nothing. The page reads its structured result and fills the bar.
import { z } from "zod";
import { resolveModel } from "../cli/lib/models.mjs";
import { estimate } from "../cli/core/views.mjs";
import { cleanVideoPicks } from "../cli/director/video-picks.mjs";
import { findLook } from "../cli/director/looks.mjs";
import { MAX_PLANNED_SHOTS, planFilm, RATIOS } from "../cli/director/scenes.mjs";
import { compileFor, scenePrices } from "../cli/director/scene-make.mjs";
import { EXPLORE_RUN } from "../cli/lib/run.mjs";
import { ok } from "./results.mjs";

export const MAX_COUNT = 4;

/** The tools Explore's chat gets: free ones that only read, propose_take and propose_film. */
export const EXPLORE_TOOLS = new Set(["status", "list_models", "list_presets", "list_looks", "estimate", "list_assets", "get_asset", "get_menu", "list_voices", "list_skills", "get_skill", "propose_take", "propose_film"]);

/** The MCP instructions in Explore mode, where nothing the chat can call spends money. */
export const EXPLORE_INSTRUCTIONS =
  "Shard, a motion-design studio over kie.ai, WaveSpeed and OpenRouter, in Explore mode. Nothing you can call spends money: " +
  "you plan one take (a picture or a video), and the user presses Generate, which shows the price; " +
  "or you plan a whole film of several shots with propose_film, and the user presses Make this film, which is free. " +
  "Look first (list_models, list_looks, get_menu, list_assets, estimate), then call propose_take with the whole plan. " +
  "propose_take fills the user's prompt bar; call it again to change the plan. " +
  "The user keeps a skill library (list_skills): when a request matches a skill's description, load it with get_skill and follow it.";

const Picks = z
  .object({
    move: z.string().optional().describe("An id from get_menu's moves."),
    speed: z.string().optional().describe("An id from get_menu's speeds; needs a move other than static."),
    size: z.string().optional().describe("An id from get_menu's sizes."),
    angle: z.string().optional().describe("An id from get_menu's angles."),
    lens: z.string().optional().describe("An id from get_menu's lenses."),
    light: z.string().optional().describe("An id from get_menu's lights."),
  })
  .passthrough();

const pick = (what, group) => z.string().optional().describe(`${what} An id from get_menu's ${group}.`);
const Shot = z.object({
  title: z.string().min(1).describe("A few words that name the shot."),
  scene: z.string().describe("Who and what is in the shot and where. Write a Library item as @library:name."),
  goal: z.string().optional().describe("What the shot is for in the film."),
  stages: z
    .array(
      z.object({
        title: z.string(),
        seconds: z.number().int().min(1),
        camera: z.string().optional().describe("Anything the picks do not say."),
        action: z.string().describe("What happens."),
        end: z.string().optional().describe("How the stage ends."),
        picks: z.object({ move: pick("The camera move.", "moves"), speed: pick("How fast the move is; needs a move other than static.", "speeds"), size: pick("The shot size.", "sizes"), angle: pick("The camera angle.", "angles") }).optional(),
      }),
    )
    .min(1)
    .describe("The shot from start to end. Their seconds add up to the shot's length, 4 to 30."),
  style: z.string().optional().describe("Leave out when the film has a look: the look's own words are used."),
  audio: z.string().optional().describe('Sound and dialogue. Dialogue is written @library:name says {"line"}.'),
  picks: z.object({ lens: pick("The lens.", "lenses"), light: pick("The lighting.", "lights") }).optional(),
});

const Proposal = z.object({
  kind: z.enum(["image", "video"]),
  prompt: z.string(),
  model: z.string(),
  aspectRatio: z.string().nullable(),
  durationS: z.number().nullable(),
  resolution: z.string().nullable(),
  look: z.string().nullable(),
  picks: z.record(z.string(), z.string()),
  refs: z.array(z.object({ source: z.string(), role: z.string() })),
  sound: z.boolean(),
  count: z.number().int(),
});

const usd = (v) => `$${v.toFixed(2)}`;

/** The route field that turns a model's sound off, or null when it has no switch. */
export const audioOffParam = (model) => model?.promptProfile?.audioOff ?? null;

export function registerExplore(tool, { catalog, ctx }) {
  tool(
    "propose_take",
    {
      title: "Propose a take",
      description:
        "Free; spends nothing. Fills the user's prompt bar in Explore with one take: the prompt, the model and its settings, a look, " +
        "camera and lighting picks from get_menu, Library references, sound and how many takes. Returns the price of each take and " +
        "of them all, and any problem with the plan. The user checks the bar and presses Generate; you cannot generate. " +
        "Write the prompt the model will read, in full: name each Library reference in it the way the user did.",
      inputSchema: {
        kind: z.enum(["image", "video"]),
        prompt: z.string().min(1).describe("The full prompt the model will read."),
        model: z.string().describe("A model id from list_models of this kind."),
        aspect_ratio: z.string().optional(),
        duration_s: z.number().int().positive().optional().describe("Video only."),
        resolution: z.string().optional(),
        look: z.string().optional().describe("An id from list_looks. Video only."),
        picks: Picks.optional().describe("Camera and lighting from get_menu. Video only."),
        refs: z
          .array(z.object({ source: z.string().describe("A Library item's name."), role: z.string() }))
          .optional()
          .describe("Library references with the role each plays (identity, style, first_frame...)."),
        sound: z.boolean().optional().describe("Video only: false turns the model's own sound off, where it has a switch."),
        count: z.number().int().min(1).max(MAX_COUNT).optional().describe(`How many takes, 1 to ${MAX_COUNT}.`),
      },
      outputSchema: {
        proposal: Proposal,
        estimateUsd: z.number().nullable(),
        totalUsd: z.number().nullable(),
        allowed: z.boolean(),
        problems: z.array(z.string()),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (a) => {
      const model = resolveModel(catalog, a.model, a.kind);
      const video = a.kind === "video";
      const problems = [];
      const picks = video ? (cleanVideoPicks(a.picks ?? null) ?? {}) : {};
      const look = video && a.look ? findLook(a.look).id : null;
      const { library, store, limits } = ctx();
      const refs = (a.refs ?? []).filter((r) => {
        try {
          library.get(r.source);
        } catch {
          problems.push(`No Library item "${r.source}".`);
          return false;
        }
        if (!catalog.roles.includes(r.role)) {
          problems.push(`"${r.role}" is not a reference role. Roles: ${catalog.roles.join(", ")}.`);
          return false;
        }
        return true;
      });
      const audioOff = video ? audioOffParam(model) : null;
      const sound = video && audioOff ? a.sound !== false : video ? Boolean(model.nativeAudio) : false;
      if (video && a.sound === false && !audioOff) problems.push(`${model.id} has no sound switch.`);
      const count = a.count ?? 1;
      const est = estimate(
        catalog,
        {
          model: model.id,
          durationS: video ? a.duration_s : undefined,
          resolution: a.resolution,
          aspectRatio: a.aspect_ratio,
          refs,
          params: video && audioOff && !sound ? { [audioOff.param]: audioOff.value } : {},
        },
        { store, limits },
      );
      problems.push(...est.problems);
      const proposal = {
        kind: a.kind,
        prompt: a.prompt,
        model: model.id,
        aspectRatio: a.aspect_ratio ?? null,
        durationS: video ? (a.duration_s ?? null) : null,
        resolution: a.resolution ?? null,
        look,
        picks,
        refs,
        sound,
        count,
      };
      const each = est.estimateUsd;
      const total = each == null ? null : Math.round(each * count * 100) / 100;
      const head =
        each == null
          ? `Filled the bar: ${model.id}, no price yet.`
          : `Filled the bar: ${model.id}, ${usd(each)} a take${count > 1 ? `, ${usd(total)} for ${count}` : ""}.`;
      const tail = problems.length ? ` Problems: ${problems.join(" ")}` : " Nothing was spent: the user presses Generate.";
      return ok(head + tail, { proposal, estimateUsd: each, totalUsd: total, allowed: est.allowed && !problems.length, problems });
    },
  );

  const Data = z.record(z.string(), z.unknown());
  tool(
    "propose_film",
    {
      title: "Propose a film",
      description:
        "Free; spends nothing and saves nothing. Shows the user a whole film of several shots: its idea, ratio, look and every shot in full. " +
        "Use it when they ask for a film, a story, an ad or anything longer than one shot; use propose_take for one picture or one clip. " +
        "The user reads the plan and presses Make this film, which writes it as a film whose shots they can edit and make one by one. " +
        "Returns what all drafts and all 720p finals would cost, and any problem with a shot. Call it again with the whole plan to change it.",
      inputSchema: {
        name: z.string().min(1).describe("A short name for the film, 2 to 4 words. It becomes the film's folder name."),
        idea: z.string().min(1).describe("What the film is about, in one to three sentences."),
        ratio: z.enum(RATIOS).optional().describe("16:9 when left out."),
        look: z.string().optional().describe("An id from list_looks, used for every shot."),
        shots: z.array(Shot).min(1).max(MAX_PLANNED_SHOTS),
      },
      outputSchema: {
        film: z.object({ name: z.string(), idea: Data, shots: z.array(Data) }),
        draftsUsd: z.number().nullable(),
        finalsUsd: z.number().nullable(),
        problems: z.array(z.string()),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (a) => {
      const shots = a.shots.map(({ title, picks, stages, ...cards }) => ({
        title,
        cards: { ...cards, stages: stages.map((s) => ({ camera: "", end: "", ...s })), ...(picks ? { picks } : {}) },
      }));
      const plan = planFilm({ text: a.idea, ratio: a.ratio ?? "16:9", ...(a.look ? { look: a.look } : {}) }, shots);
      const { library, store, limits } = ctx();
      const problems = [];
      const sums = { draft: 0, final720: 0 };
      plan.scenes.forEach((scene, i) => {
        const compiled = compileFor(catalog, EXPLORE_RUN, scene, library);
        problems.push(...compiled.problems.map((p) => `Shot ${i + 1}: ${p}`));
        const prices = scenePrices(catalog, scene, { store, limits, compiled });
        for (const k of Object.keys(sums)) sums[k] = sums[k] == null || prices[k].usd == null ? null : sums[k] + prices[k].usd;
      });
      const cents = (v) => (v == null ? null : Math.round(v * 100) / 100);
      const film = { name: a.name, idea: plan.idea, shots: plan.scenes.map(({ title, durationS, refs, cards }) => ({ title, durationS, refs, cards })) };
      const draftsUsd = cents(sums.draft);
      const finalsUsd = cents(sums.final720);
      const cost = draftsUsd == null || finalsUsd == null ? "no price yet" : `about ${usd(draftsUsd)} for a draft of every shot, ${usd(finalsUsd)} for 720p finals`;
      const n = film.shots.length;
      return ok(
        `Showed the plan: ${n} ${n === 1 ? "shot" : "shots"}, ${plan.idea.lengthS}s, ${cost}.` +
          (problems.length ? ` Problems: ${problems.join(" ")}` : " Nothing was spent or saved: the user presses Make this film."),
        { film, draftsUsd, finalsUsd, problems },
      );
    },
  );
}
