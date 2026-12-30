import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const TMP = mkdtempSync(join(tmpdir(), "kie-openrouter-"));
process.env.KIE_RUNS_DIR = join(TMP, "runs");
process.env.KIE_LIMITS_FILE = join(TMP, "limits.json");
process.env.KIE_KEY_HOME = TMP;
delete process.env.KIE_API_KEY;
delete process.env.WAVESPEED_API_KEY;
process.env.OPENROUTER_API_KEY = "or-secret-key-for-tests";

const { loadCatalog, resolveModel, routesFor, buildInput, firstRoute, effectiveRoute, keyProviders } = await import("../cli/lib/models.mjs");
const { getProvider, createBody, providerCredits, taskCost, downloadKey } = await import("../cli/lib/providers.mjs");
const { estimateUsd } = await import("../cli/lib/budget.mjs");
const { orderRoutes } = await import("../cli/lib/order.mjs");
const { createTask } = await import("../cli/lib/client.mjs");
const { extractUrls, download, waitForTask } = await import("../cli/lib/poll.mjs");
const { uploadFile } = await import("../cli/lib/upload.mjs");
const { openJobs } = await import("../cli/core/jobs.mjs");
const { submitJob, waitJob } = await import("../cli/core/generate.mjs");
const { planJob, doctor } = await import("../cli/core/views.mjs");
const { expandRefs } = await import("../cli/core/refs.mjs");

const catalog = loadCatalog();
const prov = getProvider(catalog, "openrouter");
const KEY = process.env.OPENROUTER_API_KEY;
const routeOf = (id) => routesFor(catalog, resolveModel(catalog, id)).find((r) => r.provider === "openrouter");
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const png = join(TMP, "face.png");
writeFileSync(png, PNG);

const realFetch = globalThis.fetch;
let calls;
/** Answers each request from a list, in order. Nothing here reaches the network. */
function reply(...answers) {
  calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init, auth: init.headers?.Authorization ?? null });
    const a = answers.shift();
    assert.ok(a, `unexpected request to ${url}`);
    return a instanceof Response ? a : new Response(JSON.stringify(a.json), { status: a.status ?? 200, headers: { "content-type": "application/json" } });
  };
}
const file = (bytes, type) => new Response(bytes, { status: 200, headers: { "content-type": type } });

beforeEach(() => reply());
afterEach(() => {
  globalThis.fetch = realFetch;
  process.env.OPENROUTER_API_KEY = KEY;
  delete process.env.KIE_API_KEY;
});

describe("the request OpenRouter gets", () => {
  test("a first and last frame become frame_images, and no aspect ratio goes with them on Seedance 2.5", () => {
    const route = routeOf("seedance-2-5");
    const { input, problems } = buildInput(route, {
      prompt: "a fox", duration: 5, resolution: "480p", aspect_ratio: "16:9",
      refs: [{ role: "first_frame", url: "https://x.test/a.png" }, { role: "last_frame", url: "https://x.test/b.png" }],
    });
    assert.deepEqual(problems, []);
    assert.deepEqual(createBody(prov, "videos", route.model, input), {
      model: "bytedance/seedance-2.5", prompt: "a fox", duration: 5, resolution: "480p", generate_audio: true, task: "generate",
      frame_images: [
        { type: "image_url", image_url: { url: "https://x.test/a.png" }, frame_type: "first_frame" },
        { type: "image_url", image_url: { url: "https://x.test/b.png" }, frame_type: "last_frame" },
      ],
    });
  });

  test("pictures, voice cards and voices become typed input_references in order", () => {
    const route = routeOf("seedance-2-5");
    const { input, problems } = buildInput(route, {
      prompt: "p", duration: 5, resolution: "720p", aspect_ratio: "9:16",
      refs: [{ role: "voice", url: "https://x.test/v.mp3" }, { role: "voicecard", url: "https://x.test/v.mp4" }, { role: "identity", url: "https://x.test/1.png" }, { role: "style", url: "https://x.test/2.png" }],
    });
    assert.deepEqual(problems, []);
    assert.deepEqual(createBody(prov, "videos", route.model, input).input_references, [
      { type: "image_url", image_url: { url: "https://x.test/1.png" } },
      { type: "image_url", image_url: { url: "https://x.test/2.png" } },
      { type: "video_url", video_url: { url: "https://x.test/v.mp4" } },
      { type: "audio_url", audio_url: { url: "https://x.test/v.mp3" } },
    ]);
  });

  test("what a scene's draft asks for is not sent, and an edit is refused", () => {
    const route = routeOf("seedance-2-5");
    const base = { prompt: "p", duration: 5, resolution: "480p" };
    const draft = buildInput(route, { ...base, params: { draft: true, generate_audio: false, omni_reference_task_type: "reference" } });
    assert.deepEqual(draft.problems, []);
    assert.equal("draft" in draft.input || "omni_reference_task_type" in draft.input, false);
    assert.equal(draft.input.generate_audio, false);
    assert.match(buildInput(route, { ...base, params: { omni_reference_task_type: "edit" } }).problems[0], /omni_reference_task_type/);
  });

  test("Seedream's quality goes as a resolution, and 4k as OpenRouter spells it", () => {
    const pro = buildInput(routeOf("seedream-5-pro"), { prompt: "p", quality: "high", aspect_ratio: "16:9" });
    assert.deepEqual(pro.problems, []);
    assert.equal(pro.input.resolution, "2K");
    assert.equal("quality" in pro.input, false);
    assert.equal(buildInput(routeOf("seedance-2"), { prompt: "p", resolution: "4k" }).input.resolution, "4K");
  });

  test("a picture from this computer goes inside the request; a missing one is refused before sending", async () => {
    const { url } = await uploadFile(catalog, png);
    assert.equal(url, pathToFileURL(png).href);
    const body = createBody(prov, "images", "m", { prompt: "p", reference_images: [url] });
    assert.equal(body.input_references[0].image_url.url, `data:image/png;base64,${PNG.toString("base64")}`);
    await assert.rejects(createTask(prov, "images", "m", { prompt: "p", reference_images: [pathToFileURL(join(TMP, "gone.png")).href] }, KEY), (e) => e.code === 4 && /Nothing was sent/.test(e.message));
    assert.equal(calls.length, 0);
  });

  test("a file that is not a picture never goes inside a request", async () => {
    const secret = join(TMP, "secret.png");
    writeFileSync(secret, "not a picture");
    assert.throws(() => createBody(prov, "images", "m", { prompt: "p", reference_images: [pathToFileURL(secret).href] }), /not a PNG, JPEG or WebP/);
  });

  test("sound from this computer asks for the kie.ai key", async () => {
    const mp3 = join(TMP, "v.mp3");
    writeFileSync(mp3, "ID3");
    await assert.rejects(uploadFile(catalog, mp3), /needs a kie\.ai key/);
    const p = buildInput(routeOf("seedance-2-5"), { prompt: "p", refs: [{ role: "voice", url: pathToFileURL(mp3).href }] }).problems;
    assert.match(p[0], /add a kie\.ai key/);
  });

  test("a route that needs web links refuses a picture on this computer", () => {
    const kie = routesFor(catalog, resolveModel(catalog, "nano-banana-2")).find((r) => r.provider === "kie");
    assert.match(buildInput(kie, { prompt: "p", refs: [{ role: "identity", url: pathToFileURL(png).href }] }).problems[0], /needs a web link/);
  });
});

describe("prices", () => {
  const usd = (id, input, o = {}) => estimateUsd(routeOf(id), { durationS: input.duration, resolution: input.resolution, input, ...o }).usd;
  test("a second costs what its pixels cost, and a wide or unknown shape is never priced low", () => {
    assert.equal(usd("seedance-2-5", { duration: 10, resolution: "720p", aspect_ratio: "16:9" }), 2.312);
    assert.equal(usd("seedance-2-5", { duration: 10, resolution: "1080p", aspect_ratio: "21:9" }), 7.464);
    assert.equal(usd("seedance-2-5", { duration: 10, resolution: "1080p" }), 7.464);
    assert.equal(usd("seedance-2", { duration: 5, resolution: "4k", aspect_ratio: "16:9" }), 3.888);
    assert.equal(usd("seedance-2", { duration: 10, resolution: "720p", aspect_ratio: "16:9", first_frame: "x" }), 1.985);
  });
  test("a reference video bills its own seconds, at the rate for the shape", () => {
    assert.equal(usd("seedance-2-5", { duration: 5, resolution: "480p", aspect_ratio: "16:9", reference_videos: ["x"] }, { inputS: 5 }), 0.615);
  });
  test("MiniMax H3 adds each picture", () => {
    assert.equal(usd("minimax-h3", { duration: 5, resolution: "2K", first_frame: "x" }), 0.69);
    assert.equal(usd("minimax-h3", { duration: 5, resolution: "2K" }), 0.65);
  });
  test("pictures are priced by the size asked for", () => {
    const pro = routeOf("seedream-5-pro");
    assert.equal(estimateUsd(pro, { quality: "basic", input: {} }).usd, 0.045);
    assert.equal(estimateUsd(pro, { quality: "high", input: {} }).usd, 0.09);
    assert.equal(estimateUsd(pro, { input: {} }).usd, 0.045);
    assert.equal(estimateUsd(routeOf("nano-banana-2"), { input: {} }).usd, 0.101);
  });
  test("the finished job's own cost is read in dollars, and a missing one stays unknown", () => {
    assert.deepEqual(taskCost(prov, { usage: { cost: 0.5141 } }), { usd: 0.5141, credits: null });
    assert.equal(taskCost(prov, { status: "failed" }), null);
    assert.equal(taskCost(prov, { usage: { cost: 0, is_byok: true } }), null);
  });
});

describe("the key", () => {
  test("a key with no spending limit of its own is a working key", async () => {
    reply({ json: { data: { usage: 3, limit: null, limit_remaining: null } } }, { json: { data: { limit: 20, limit_remaining: 12.3456 } } });
    const { checks } = await doctor(catalog, {});
    const mine = checks.filter((c) => /^OpenRouter:/.test(c.text));
    assert.deepEqual(mine.map((c) => c.level), ["ok", "ok"]);
    assert.match(mine[1].text, /no spending limit/);
    assert.equal(await providerCredits(prov, KEY), 12.35);
  });

  test("it goes only to OpenRouter's own address, on the one path that needs it", () => {
    assert.equal(downloadKey(prov, "https://openrouter.ai/api/v1/videos/abc/content?index=0", KEY), KEY);
    for (const url of [
      "https://openrouter.ai/api/v1/videos/media/tok",
      "https://openrouter.ai.evil.test/api/v1/videos/abc/content",
      "http://openrouter.ai/api/v1/videos/abc/content",
      "https://evil.test/api/v1/videos/abc/content",
    ]) assert.equal(downloadKey(prov, url, KEY), null, url);
    assert.equal(downloadKey(getProvider(catalog, "kie"), "https://api.kie.ai/x", KEY), null);
  });

  test("a download sent with the key refuses a redirect", async () => {
    reply(file("x", "video/mp4"));
    await download("https://openrouter.ai/api/v1/videos/abc/content", join(TMP, "a.mp4"), { within: TMP, key: KEY });
    assert.equal(calls[0].init.redirect, "error");
    assert.equal(calls[0].auth, `Bearer ${KEY}`);
  });
});

describe("results", () => {
  test("open links are used before keyed ones, one set only", () => {
    const both = { urls: ["https://openrouter.ai/api/v1/videos/media/t"], unsigned_urls: ["https://openrouter.ai/api/v1/videos/a/content?index=0"] };
    assert.deepEqual(extractUrls(both, prov.baseUrl), both.urls);
    assert.deepEqual(extractUrls({ unsigned_urls: ["/api/v1/videos/a/content?index=0"] }, prov.baseUrl), both.unsigned_urls);
  });

  test("an expired job is a failure, with OpenRouter's reason", async () => {
    reply({ json: { id: "a", status: "expired", error: { message: "took too long" } } });
    await assert.rejects(waitForTask(prov, "videos", "a", { key: KEY, intervalMs: 1 }), (e) => /took too long/.test(e.message));
  });

  test("a refusal gives OpenRouter's words and is free to retry elsewhere; a timeout is not", async () => {
    reply({ status: 402, json: { error: { code: 402, message: "Insufficient credits" } } }, { status: 408, json: { error: { message: "timeout" } } });
    await assert.rejects(createTask(prov, "videos", "m", { prompt: "p" }, KEY), (e) => e.code === 4 && /Insufficient credits/.test(e.message));
    await assert.rejects(createTask(prov, "videos", "m", { prompt: "p" }, KEY), (e) => e.code === 5);
  });
});

describe("a whole job with only an OpenRouter key", () => {
  const LIMITS = { dailyUsd: 10, allowRoots: [] };
  const make = async (capability, id, values, answers) => {
    const store = openJobs(mkdtempSync(join(tmpdir(), "kie-store-")));
    reply({ json: { data: { limit: null, limit_remaining: null } } }, ...answers);
    const sub = await submitJob(catalog, { capability, model: resolveModel(catalog, id), values, run: "or-test", artifactBase: `${id}-out` }, { store, limits: LIMITS });
    return { store, sub, done: await waitJob(catalog, store, sub.job.id) };
  };

  test("a video is submitted, polled, saved as .mp4 and recorded at its real cost", async () => {
    const { store, sub } = await make("video", "seedance-2-5", { prompt: "a fox", duration: 5, resolution: "480p", aspect_ratio: "16:9" }, [
      { status: 202, json: { id: "vid-1", polling_url: "/api/v1/videos/vid-1", status: "pending" } },
      { json: { id: "vid-1", status: "completed", urls: ["https://openrouter.ai/api/v1/videos/media/tok"], usage: { cost: 0.5143 } } },
      file("video", "video/mp4"),
      { json: { data: { limit: null, limit_remaining: null } } },
    ]);
    const job = store.get(sub.job.id);
    assert.equal(job.state, "succeeded");
    assert.equal(job.provider, "openrouter");
    assert.match(job.artifacts[0], /\.mp4$/);
    assert.equal(calls[1].url, "https://openrouter.ai/api/v1/videos");
    assert.equal(calls[2].url, "https://openrouter.ai/api/v1/videos/vid-1");
    assert.equal(calls[3].auth, null);
    assert.match(JSON.stringify(job), /0\.5143/);
  });

  test("a picture from this computer makes a picture, and its bytes stay out of the job record", async () => {
    const { url } = await uploadFile(catalog, png);
    const { store, sub } = await make("image", "nano-banana-2", { prompt: "p", aspect_ratio: "1:1", refs: [{ role: "identity", url }], _useI2v: true }, [
      { status: 202, json: { id: "img-1", status: "pending" } },
      { json: { id: "img-1", status: "completed", urls: ["https://openrouter.ai/api/v1/images/media/tok"] } },
      file(PNG, "image/png"),
      { json: { data: { limit: null, limit_remaining: null } } },
    ]);
    const job = store.get(sub.job.id);
    assert.equal(job.state, "succeeded");
    assert.match(job.artifacts[0], /\.png$/);
    assert.match(calls[1].init.body, /data:image\/png;base64/);
    assert.doesNotMatch(JSON.stringify(job), /base64/);
  });
});

describe("moving a job from kie.ai to OpenRouter", () => {
  const LIMITS = { dailyUsd: 50, allowRoots: [] };
  const submit = (capability, id, values, answers, more = {}) => {
    process.env.KIE_API_KEY = "k";
    reply(...answers);
    const store = openJobs(mkdtempSync(join(tmpdir(), "kie-store-")));
    return submitJob(catalog, { capability, model: resolveModel(catalog, id), values, run: "or-move", artifactBase: "x", ...more }, { store, limits: LIMITS });
  };
  const kieBalance = (n) => ({ json: { code: 200, data: n } });
  const orKey = (left) => ({ json: { data: { limit_remaining: left } } });

  test("an empty kie.ai balance moves the job on, and OpenRouter's dollars are not recorded as credits", async () => {
    const sub = await submit("image", "nano-banana-2", { prompt: "p", aspect_ratio: "1:1" }, [kieBalance(0), orKey(5), { status: 202, json: { id: "gen-img-1" } }]);
    assert.equal(sub.job.provider, "openrouter");
    assert.equal(sub.job.failedOver, true);
    assert.equal(sub.job.creditsBefore, null);
    assert.equal(sub.quotedUsd, 0.06);
  });

  test("with every balance empty it stops as a budget refusal that names each one", async () => {
    await assert.rejects(submit("image", "nano-banana-2", { prompt: "p", aspect_ratio: "1:1" }, [kieBalance(0), orKey(0)]), (e) =>
      e.code === 2 && /kie\.ai has no credits/.test(e.message) && /OpenRouter has no credits/.test(e.message));
  });

  test("a job is not sent on for more than twice the first price", async () => {
    const values = { prompt: "p", duration: 8, aspect_ratio: "16:9" };
    await assert.rejects(submit("video", "veo-3-1", values, [kieBalance(100), { json: { code: 402, msg: "no credit" } }, orKey(null)], { budgetUsd: 10 }), (e) =>
      e.code === 2 && /no credit/.test(e.message) && /\$3\.20 instead of \$1\.2/.test(e.message));
    assert.equal(calls.length, 3);
    await assert.rejects(submit("video", "veo-3-1", values, [orKey(null)], { budgetUsd: 10, exclude: ["kie"], quotedUsd: 1.275 }), /instead of \$1\.2/);
  });

  test("a failed picture is free, so it can be tried again; a failed video may not be", async () => {
    for (const [capability, id, values, state] of [
      ["image", "nano-banana-2", { prompt: "p", aspect_ratio: "1:1" }, "failed-confirmed-free"],
      ["video", "seedance-2-5", { prompt: "p", duration: 5, resolution: "480p", aspect_ratio: "16:9" }, "failed-unconfirmed"],
    ]) {
      reply(orKey(null), { status: 202, json: { id: "t-1" } }, { json: { id: "t-1", status: "failed", error: { message: "no" } } });
      const store = openJobs(mkdtempSync(join(tmpdir(), "kie-store-")));
      const sub = await submitJob(catalog, { capability, model: resolveModel(catalog, id), values, run: "or-fail", artifactBase: "x" }, { store, limits: LIMITS });
      assert.equal((await waitJob(catalog, store, sub.job.id)).job.state, state);
    }
  });

  test("a dry run with a picture and no kie.ai key prices the provider the real job would use", async () => {
    process.env.WAVESPEED_API_KEY = "ws";
    try {
      const { refs } = await expandRefs([{ source: png, role: "first_frame" }], { catalog, library: null, upload: null, dryRun: true });
      reply(orKey(null));
      const store = openJobs(mkdtempSync(join(tmpdir(), "kie-store-")));
      const plan = await submitJob(catalog, { capability: "video", model: resolveModel(catalog, "minimax-h3"), values: { prompt: "p", duration: 5, refs, _useI2v: true }, run: "or-dry", artifactBase: "x", dryRun: true }, { store, limits: LIMITS });
      assert.equal(plan.route.provider, "openrouter");
      assert.equal(plan.estimateUsd, 0.69);
    } finally {
      delete process.env.WAVESPEED_API_KEY;
    }
  });
});

describe("which route goes first", () => {
  const withKeys = (keys, fn) => {
    Object.assign(process.env, keys);
    try {
      return fn();
    } finally {
      for (const k of Object.keys(keys)) if (k !== "OPENROUTER_API_KEY") delete process.env[k];
    }
  };
  const all = { KIE_API_KEY: "k", WAVESPEED_API_KEY: "ws" };
  const order = (id, values = {}, o) => orderRoutes(routesFor(catalog, resolveModel(catalog, id)), { prompt: "p", ...values }, o);

  test("limits before a job's settings are known come from the first listed route, or OpenRouter for a local picture", () => {
    withKeys({ WAVESPEED_API_KEY: "ws" }, () => {
      const routes = routesFor(catalog, resolveModel(catalog, "seedance-2"));
      assert.equal(firstRoute(routes).provider, "wavespeed");
      assert.equal(firstRoute(routes, { localFiles: true }).provider, "openrouter");
    });
  });

  test("the cheapest provider goes first, in the price shown and in the job sent", async () => {
    await withKeys(all, async () => {
      assert.equal(order("seedance-2-5")[0].route.provider, "openrouter");
      assert.equal(order("nano-banana-2")[0].route.provider, "kie");
      const plan = planJob(catalog, { model: "seedance-2-5", durationS: 5, resolution: "480p", aspectRatio: "16:9" });
      assert.equal(plan.route.provider, "openrouter");
      assert.equal(plan.est.usd, 0.5145);
    });
    process.env.KIE_API_KEY = "k";
    reply({ json: { data: { limit_remaining: null } } }, { status: 202, json: { id: "v" } });
    const store = openJobs(mkdtempSync(join(tmpdir(), "kie-store-")));
    const sub = await submitJob(catalog, { capability: "video", model: resolveModel(catalog, "seedance-2-5"), values: { prompt: "p", duration: 5, resolution: "480p", aspect_ratio: "16:9" }, run: "or-cheap", artifactBase: "x" }, { store, limits: { dailyUsd: 10, allowRoots: [] } });
    assert.equal(sub.job.provider, "openrouter");
    assert.equal(sub.estimateUsd, 0.5145);
  });

  test("OpenRouter's top-up fee counts: a price it wins by less than the fee does not go there", () => {
    withKeys({ ...all, KIE_WITHDRAWN_ROUTES: "1" }, () => assert.equal(order("seedance-2-fast", { duration: 5, resolution: "720p", aspect_ratio: "16:9" })[0].route.provider, "kie"));
  });

  test("a route its provider stopped listing is used only when asked for by name", () => {
    withKeys({ KIE_API_KEY: "k" }, () => {
      const model = resolveModel(catalog, "seedance-2-5");
      const kie = routesFor(catalog, model).at(-1);
      assert.equal(kie.provider, "kie");
      assert.equal(kie.usable, false);
      assert.match(kie.skipReason, /kie\.ai stopped listing this model/);
      assert.equal(order("seedance-2-5")[0].route.provider, "openrouter");
      assert.equal(orderRoutes(routesFor(catalog, model, { only: "kie" }), { prompt: "p" })[0].route.provider, "kie");
    });
    withKeys({ KIE_API_KEY: "k", KIE_WITHDRAWN_ROUTES: "1" }, () => {
      assert.equal(routesFor(catalog, resolveModel(catalog, "seedance-2-5"))[0].usable, true);
    });
    assert.deepEqual(keyProviders(catalog, resolveModel(catalog, "seedance-2-5")), ["OpenRouter", "WaveSpeed"]);
  });

  test("a cheaper provider is never a smaller or shorter result", () => {
    withKeys(all, () => {
      const [first, second, last] = order("minimax-h3");
      assert.equal(first.route.provider, "kie");
      assert.equal(second.route.provider, "wavespeed");
      assert.equal(String(second.values.resolution).toLowerCase(), "768p");
      assert.equal(second.values.duration, 6);
      assert.equal(last.rank, 2);
      assert.equal(order("minimax-h3", { resolution: "2K" })[0].route.provider, "kie");
    });
  });

  test("a provider whose request format was never captured does not overtake one that was", () => {
    withKeys(all, () => assert.equal(order("seedance-2-5").at(-1).route.provider, "wavespeed"));
  });

  test("a plan with a still and only an OpenRouter key has a price and no problems", () => {
    const plan = planJob(catalog, { model: "seedance-2-5", durationS: 5, resolution: "480p", aspectRatio: "16:9", refs: [{ role: "first_frame" }] });
    assert.equal(plan.route.provider, "openrouter");
    assert.deepEqual(plan.problems, []);
    assert.equal(plan.est.usd, 0.5375);
  });

  test("every OpenRouter route builds a request from its own defaults", () => {
    for (const m of catalog.list) {
      const r = routesFor(catalog, m).find((x) => x.provider === "openrouter");
      if (r) assert.deepEqual(buildInput(effectiveRoute(r, false), { prompt: "p" }).problems, [], m.id);
    }
  });
});
