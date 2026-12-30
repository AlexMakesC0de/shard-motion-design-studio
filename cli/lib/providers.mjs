import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { usage, provider as providerError, uncertain } from "./errors.mjs";
import { redact } from "./redact.mjs";
import { imageDataUrl, isLocalFile } from "./inline.mjs";

/**
 * Three resellers, one interface.
 *
 * They are not shaped alike and pretending otherwise is what breaks:
 *   kie        POST /api/v1/jobs/createTask  { model, input }   errors in the BODY (HTTP 200 + code 500)
 *   wavespeed  POST /api/v3/{model}          the input itself   errors in the HTTP status
 *   openrouter POST /api/v1/videos           { model, ...input, frame_images, input_references }
 *
 * The differences live in models.json under `providers`. What must never be config is the failover POLICY -- see canFailOver.
 */

export function getProvider(catalog, name) {
  const p = catalog.providers && Object.hasOwn(catalog.providers, name) ? catalog.providers[name] : undefined;
  if (!p) {
    throw usage(
      `Unknown provider "${name}". Configured: ${Object.keys(catalog.providers ?? {}).join(", ")}`,
    );
  }
  return { name, ...p };
}

/** The provider's key file. KIE_KEY_HOME stands in for the home folder (tests). */
export const providerKeyPath = (prov) => join(process.env.KIE_KEY_HOME || homedir(), prov.keyFile);

const dotenvKey = (prov) => {
  const dotenv = join(process.cwd(), ".env");
  if (!existsSync(dotenv)) return null;
  const m = readFileSync(dotenv, "utf8").match(new RegExp(`^\\s*${prov.keyEnv}\\s*=\\s*(.+)\\s*$`, "m"));
  return m ? m[1].replace(/^["']|["']$/g, "").trim() || null : null;
};

/** Where the key comes from, in the order providerKey reads them, without reading it out: "env", "dotenv", "file" or null. */
export function keySource(prov) {
  if (process.env[prov.keyEnv]?.trim()) return "env";
  if (dotenvKey(prov)) return "dotenv";
  const file = providerKeyPath(prov);
  return existsSync(file) && readFileSync(file, "utf8").trim() ? "file" : null;
}

/** Per-provider key. Never a flag: argv lands in shell history and the transcript. */
export function providerKey(prov, { required = true } = {}) {
  const fromEnv = process.env[prov.keyEnv];
  if (fromEnv?.trim()) return fromEnv.trim();

  const fromDotenv = dotenvKey(prov);
  if (fromDotenv) return fromDotenv;

  const keyfile = providerKeyPath(prov);
  if (existsSync(keyfile)) return readFileSync(keyfile, "utf8").trim();

  if (!required) return null;
  throw usage(
    `No ${prov.label} API key. Paste it in the studio under Settings, set ${prov.keyEnv}, or write it to ~/${prov.keyFile}${process.platform === "win32" ? "" : " (chmod 600)"}.\n` +
      `Get one at ${prov.signup}. Do not pass it as a flag.`,
  );
}

export const hasKey = (prov) => Boolean(providerKey(prov, { required: false }));

export function createUrl(prov, family, modelString) {
  const fam = prov.families[family];
  if (!fam) throw usage(`Provider ${prov.name} has no API family "${family}".`);
  const path = fam.modelInPath
    ? fam.create.replace("{model}", modelString)
    : fam.create;
  return prov.baseUrl + path;
}

export function queryUrl(prov, family, taskId) {
  const fam = prov.families[family];
  if (fam.idInPath) return prov.baseUrl + fam.query.replace("{id}", encodeURIComponent(taskId));
  return `${prov.baseUrl}${fam.query}?${fam.queryParam}=${encodeURIComponent(taskId)}`;
}

export function createBody(prov, family, modelString, input) {
  const shape = prov.families[family].bodyShape;
  if (shape === "bare") return input; // wavespeed: the body IS the input
  if (shape === "flat") return { model: modelString, ...input }; // kie veo
  if (shape === "references") return referenceBody(modelString, input); // openrouter
  return { model: modelString, input }; // kie jobs
}

/** OpenRouter takes frames and references as typed lists. A picture still on this computer goes inside the request. */
function referenceBody(modelString, input) {
  const { first_frame, last_frame, reference_images = [], reference_videos = [], reference_audios = [], ...rest } = input;
  const item = (type, url) => ({ type, [type]: { url: isLocalFile(url) ? imageDataUrl(url) : url } });
  const frames = [
    ...(first_frame ? [{ ...item("image_url", first_frame), frame_type: "first_frame" }] : []),
    ...(last_frame ? [{ ...item("image_url", last_frame), frame_type: "last_frame" }] : []),
  ];
  const references = [
    ...reference_images.map((url) => item("image_url", url)),
    ...reference_videos.map((url) => item("video_url", url)),
    ...reference_audios.map((url) => item("audio_url", url)),
  ];
  return {
    model: modelString,
    ...rest,
    ...(frames.length ? { frame_images: frames } : {}),
    ...(references.length ? { input_references: references } : {}),
  };
}

/**
 * Did the provider reject this? kie answers in the body, wavespeed in the status.
 * Getting this wrong reads a rejection as a success and then fails confusingly
 * later on a missing task id.
 */
export function readFailure(prov, res) {
  if (prov.errorInBody) {
    const code = res.json?.code;
    if (typeof code === "number" && code !== (prov.bodyOkCode ?? 200)) {
      return `code ${code}: ${redact(res.json?.msg ?? res.json?.message ?? "(no message)")}`;
    }
  }
  if (!res.ok) {
    return `HTTP ${res.status}: ${redact(
      res.json?.message ?? res.json?.msg ?? res.json?.error?.message ?? res.json?.error ?? res.text ?? "(no body)",
    )}`;
  }
  return null;
}

export function readTaskId(res) {
  const d = res.json?.data ?? res.json;
  return d?.taskId ?? d?.task_id ?? d?.id ?? null;
}

/**
 * FAILOVER POLICY. This is the part that must not be configuration.
 *
 * Falling over to a second provider means paying twice if the first one already
 * did work. So it is allowed only where the first attempt provably produced
 * nothing chargeable and provably left no job to rejoin:
 *
 *   4  provider error   -> YES. Rejected outright, or the job failed upstream.
 *   2  budget refused   -> NO.  Our decision, not their outage. A fallback would
 *                              silently spend money the cap just refused. An empty
 *                              balance is the exception: nothing was sent.
 *   3  invalid request  -> NO.  Our bug. The second provider rejects it too, for
 *                              money, after a delay.
 *   1  usage error      -> NO.  Same reason.
 *   5  UNCERTAIN        -> NEVER. The job may exist. Failing over both double
 *                              charges AND abandons the only rejoin handle.
 *
 * WaveSpeed's own documentation independently arrives at the last rule: "do not
 * blindly retry POST submissions since disconnected responses may still
 * represent accepted predictions."
 */
export function canFailOver(err) {
  return err?.code === 4;
}

export async function providerCredits(prov, key) {
  if (!prov.credits) return null;
  const res = await fetch(prov.baseUrl + prov.credits, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
  });
  if (!res.ok) throw providerError(`${prov.label} credit check failed (HTTP ${res.status}).`);
  const json = await res.json().catch(() => null);
  const d = json?.data;
  if (prov.creditsField) return typeof d?.[prov.creditsField] === "number" ? Math.round(d[prov.creditsField] * 100) / 100 : null;
  return typeof d === "number" ? d : (d?.credits ?? d?.balance ?? null);
}

/**
 * What a finished task cost, from the provider's own record. kie reports
 * `creditsConsumed` per task (0 for a failed one), OpenRouter `usage.cost` in
 * dollars (left out of a failed one, which may still have been charged). Balance differences cannot
 * stand in for it once two jobs overlap. Providers with no per-task figure
 * return null, and the caller keeps the estimate.
 */
export function taskCost(prov, data) {
  if (prov.costInUsd) {
    // With the user's own provider key (BYOK) this is only OpenRouter's fee.
    const usd = data?.usage?.is_byok ? null : data?.usage?.cost;
    return typeof usd === "number" ? { usd: Math.round(usd * 10_000) / 10_000, credits: null } : null;
  }
  const credits = data?.creditsConsumed;
  if (typeof credits !== "number" || typeof prov.usdPerCredit !== "number") return null;
  return { usd: Math.round(credits * prov.usdPerCredit * 10_000) / 10_000, credits };
}

/**
 * The key a result link needs, or null. Only the provider's own address, on the
 * one path that asks for it, is ever sent the key: a result link comes from the
 * provider's answer, and most point at public storage.
 */
export function downloadKey(prov, url, key) {
  if (!prov.keyedDownloads) return null;
  const u = new URL(url);
  return u.origin === new URL(prov.baseUrl).origin && new RegExp(prov.keyedDownloads).test(u.pathname) ? key : null;
}

export { uncertain };
