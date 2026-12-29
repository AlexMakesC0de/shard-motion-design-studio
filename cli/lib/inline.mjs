import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename } from "node:path";
import { provider } from "./errors.mjs";

/** A picture that stays on this computer until its request is sent (upload.mjs makes these links). */
export const isLocalFile = (url) => typeof url === "string" && url.startsWith("file:");

function imageMime(buf) {
  if (buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/** The picture as a data URL. Any trouble is a clean refusal (code 4): nothing has been sent yet. */
export function imageDataUrl(url) {
  const path = fileURLToPath(url);
  let bytes;
  try {
    bytes = readFileSync(path);
  } catch (err) {
    throw provider(`Could not read ${basename(path)} (${err.code ?? err.message}). Nothing was sent.`);
  }
  const mime = imageMime(bytes);
  if (!mime) throw provider(`${basename(path)} is not a PNG, JPEG or WebP picture. Nothing was sent.`);
  return `data:${mime};base64,${bytes.toString("base64")}`;
}
