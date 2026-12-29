// The two files that start `kie` by name on Windows: kie.cmd for cmd and
// PowerShell, and a shell script named kie for Git Bash.
import { win32 } from "node:path";

export function kieLaunchers(binDir, cliSrc) {
  // From the launcher's own folder where possible, so an accented user name is
  // not in the file: cmd reads it in the system codepage, not UTF-8.
  const rel = win32.relative(binDir, cliSrc);
  const target = (win32.isAbsolute(rel) ? rel : `%~dp0${rel}`).replace(/%(?!~dp0)/g, "%%");
  const utf8 = /[^\x20-\x7e]/.test(target) ? "@chcp 65001 >nul\r\n" : "";
  const quoted = cliSrc.replaceAll("\\", "/").replaceAll("'", "'\\''");
  return [
    { name: "kie.cmd", mark: "@rem Shard", text: `@rem Shard\r\n${utf8}@node "${target}" %*\r\n` },
    { name: "kie", mark: "#!/bin/sh\n# Shard", text: `#!/bin/sh\n# Shard\nexec node '${quoted}' "$@"\n` },
  ];
}
