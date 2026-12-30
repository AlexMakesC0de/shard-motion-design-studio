# Setting up Shard

The [Quick start](../README.md#quick-start) is the short version. This page explains each step, what it changes on your computer, and what to do when something goes wrong.

## What you need

- **Node 22 or newer.** Check with `node --version`.
- **An API key from a provider**, only to generate. Start with kie.ai, and add OpenRouter for Seedance, which film scenes use. Adding WaveSpeed too gives the best experience. Planning, pricing and the tests are free and need no key.
- **ffmpeg**, only to finish films (music, captions, other aspect ratios). On macOS: `brew install ffmpeg`. On Windows: `winget install Gyan.FFmpeg`. On Ubuntu or Debian: `sudo apt install ffmpeg`. Open a new terminal afterwards. The studio says so on its first page when it cannot find ffmpeg.
- **Python 3.10+**, only to run `npm run validate` on the Ad templates.

Shard is developed on macOS. The tests also run on Linux and, apart from a few that need Unix tools or file links, on Windows, but nobody has reported making a whole film there yet.

On Windows, run the commands on this page in PowerShell. Two things differ: the installer writes `kie.cmd`, and `kie` for Git Bash, to `%USERPROFILE%\.local\bin` and tells you if that folder is not on your PATH, and you save your keys by pasting them in the studio under Settings instead of using `mkdir`, `printf` and `chmod`.

Only want a launch video? The [launch video skill](../README.md#try-it-free) installs with one command and needs none of the steps below.

## 1. Get the code and run the installer

```bash
git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
cd shard-motion-design-studio
node install.mjs --dry-run
node install.mjs
```

`--dry-run` prints what the installer would do and changes nothing. The real run:

- links each skill in `skills/` into Claude Code (`~/.claude/skills`), Codex and Kimi, for the apps that are installed. These are links, so editing a skill in the repo changes it everywhere.
- links `kie` into `~/.local/bin`. If that folder is not on your PATH, it prints the line to add to `~/.zshrc`.
- runs `npm install` in `mcp/` and registers the MCP server with Claude Code and Codex. Use `--no-mcp` to skip this.

`node install.mjs --uninstall` removes the links and the MCP registrations again.

## 2. Save your keys

One key is enough to start. **Adding all three is the most convenient and gives the best experience**: Shard sends each job to the cheapest service that has the model, and when that one fails to take it, Shard tries the next, so an empty balance does not stop you. It does not move a job that would cost more than twice the price you saw, or one the first service may already have started. You pay each service only for what it makes.

If `OPENROUTER_API_KEY` is already set for the chat, Shard can also make videos and pictures with it. Set a spending limit on that key at OpenRouter to cap what it can cost.

| Key | What it adds | Where to get it | Saved in |
|---|---|---|---|
| kie.ai | Most of the models except Seedance, and the only one for voices, music and Openjutsu. Shard also uses it to send your voices and clips to the other services. Start here. | [kie.ai/api-key](https://kie.ai/api-key) | `~/.config/kie/key` or `KIE_API_KEY` |
| WaveSpeed | A backup for some video and picture models, Wan 3.0, and Seedance from text. | [wavespeed.ai/accesskey](https://wavespeed.ai/accesskey) | `~/.config/wavespeed/key` or `WAVESPEED_API_KEY` |
| OpenRouter | Seedance, which film scenes use, and MiniMax H3, Wan 3.0, Veo 3.1, Seedream and Nano Banana 2. The same key runs the studio's chat. OpenRouter charges 5.5% on top when you add credit by card. | [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) | `~/.config/openrouter/key` or `OPENROUTER_API_KEY` |

The easiest way is to paste them in the studio under **Settings**. In a terminal, save each one in a file only you can read. For kie.ai:

```bash
mkdir -p ~/.config/kie
printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
kie doctor
```

`kie doctor` makes one free request for each key that has a balance to read, and generates nothing.

With only an OpenRouter key, Shard can make videos and pictures and use pictures from your computer. Voices, music, Openjutsu and scenes with a character's voice need the kie.ai key. The OpenRouter routes follow OpenRouter's published request format and prices, and no paid job has been run on them yet.

Never paste a key into a chat with an agent, and never pass it as a command-line flag.

## 3. Set a budget

```bash
kie limits --daily 25 --per-job 2
```

Every paid job is priced before it is sent and refused if it would pass either limit. This applies to the studio, the CLI and agents alike.

## 4. Open the studio

```bash
npm --prefix web install
npm run studio
```

The first run builds the page, then serves it at http://127.0.0.1:4317, or the next free port if 4317 is busy. It only answers your own machine. Your films, takes and spend records go in `runs/`, and saved references in `library/`; both are ignored by git.

## 5. Use it from an agent

After the installer, restart Claude Code or Codex. The tools appear under the `motion-design` MCP server, and your skills as slash commands.

**Claude Desktop** is not set up by the installer: open the studio's MCP page and paste the config it shows into Claude Desktop's settings.

## Troubleshooting

| What you see | What to do |
|---|---|
| `kie: command not found` | Add `~/.local/bin` to your PATH (the installer printed the line), or run `node cli/kie.mjs`. |
| `kie doctor` fails on the key | Check that `~/.config/kie/key` exists and holds only the key, or set `KIE_API_KEY`. |
| A finishing step fails | Install ffmpeg, then try again. Generating does not need it. |
| The agent doesn't see the tools | Restart the app after `node install.mjs`, or run it again without `--no-mcp`. |
| A Seedance model says it needs another key | kie.ai stopped listing Seedance (checked on 2026-12-30), so Shard no longer sends it there. Add an OpenRouter key. If your kie.ai account still offers Seedance, set `KIE_WITHDRAWN_ROUTES=1` before starting the studio or running `kie`. |
| The studio opens on 4318 | Another program, often an earlier studio, is using 4317. |
