// Windows lets only some accounts link to a file. The skip reason for tests that need one, or false.
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function canLinkFiles() {
  const dir = mkdtempSync(join(tmpdir(), "kie-link-"));
  try {
    symlinkSync(join(dir, "target"), join(dir, "link"), "file");
    return true;
  } catch {
    return false;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const NO_FILE_LINKS = !canLinkFiles() && "this account may not link to files";
