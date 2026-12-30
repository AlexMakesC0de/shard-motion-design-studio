<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**A free studio for making films with AI video models. It runs on your computer and shows the price before it generates anything.**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS, Windows and Linux](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

**English** · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) <sub>(translations may lag behind English)</sub>

[Website](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [Try it free](#try-it-free) · [What costs money](#what-is-free-and-what-costs-money) · [Quick start](#quick-start) · [Feature status](#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="The Shard trailer: a painter in a meadow, a ninja, a blacksmith and a pilot each say part of one sentence, then the Shard logo and wordmark appear over the clouds as a jet flies at the camera" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">Watch it with sound (19 seconds)</a></b>. Made in Shard from four Seedance 2.5 shots. The four takes in the cut cost $4.48, or $6.72 with the drafts that were left out.</sub></p>

Shard is a web studio, a command line tool and an MCP server that share the same films, Library and spending limits. You plan a film shot by shot, generate it and cut it yourself, or you ask Claude Code or Codex to do it.

Shard sends generation jobs to [kie.ai](https://kie.ai), where one API key reaches Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno and others. [OpenRouter](https://openrouter.ai) and [WaveSpeed](https://wavespeed.ai) can make many of the same videos and pictures, and they have Seedance, which kie.ai no longer lists. Film scenes are made with Seedance 2.5 through OpenRouter. One key is enough to start, but adding all of them is the most convenient and gives the best experience, because Shard sends each job to the cheapest service and moves to the next when one fails to take it. Shard is free. Generating needs credit with at least one of them, and you pay that service for what you make.

It is developed on macOS. The tests also run on Linux and, apart from a few that need Unix tools or file links, on Windows, but nobody has reported making a whole film there yet.

## Try it free

One command adds Shard's launch video skill to Claude Code, Codex or another agent. It needs Node 22 or newer and git. There is no API key, and it costs nothing.

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

Open your project in the agent and ask:

> Make a launch video for this project.

The agent reads the project, writes the scenes, shows you a picture of each one, and renders an MP4 on your computer. The words, numbers, screenshots and logo are drawn in code, so they come out exactly as you gave them.

<p align="center"><img src="docs/images/product/launch-video.webp" alt="A launch video for Shard made with the skill: two lines of text, the studio's Video page, what the trailer cost, the words Plan it, Price it, Film it, and the Shard logo" width="100%"><br><sub>Shard's own launch video, made with this skill from six scenes. It cost nothing.</sub></p>

The first run downloads the renderer, which takes a few minutes and about 700 MB. The renderer uses [Remotion](https://www.remotion.dev/docs/license), which is free for individuals and companies of up to three people.

To make films with AI video models as well, set up [the whole studio](#quick-start).

## A look around

<p align="center"><img src="docs/images/product/demo.gif" alt="A walkthrough of the Shard studio: type an idea, pick the Neo-noir look, plan the film, browse the Looks, set a push-in close-up on the Video page and see the price before generating, then the MCP page" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video: add a look and references, see the price, generate"><br><b>Video.</b> Pick a look, add references from your Library, and see the price before you generate.</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers: build a face, then a character sheet"><br><b>AI Influencers.</b> Build a face from a few choices, then a character sheet that keeps the same person in every shot.</td>
  </tr>
</table>

- **Films.** Write a brief, plan the shots, make a storyboard of stills, film each shot, review the takes and cut the result.
- **Library.** Save characters, products and places, and reuse them in any shot.
- **Openjutsu** (beta). Swap a person, outfit, object or background into a clip.
- **Skills.** Keep your favourite agent skills in one place and use them as slash commands, as MCP prompts or in the studio.
- **Graphics.** Titles, logos and numbers are drawn in code with Remotion, so they come out exactly as written.

There are 17 Looks. Each one sets the camera, light, colour, pacing and sound for a shot, on any video model.

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial look" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation look" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama look" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel look" width="24%">
</p>

[See all 17 previews](docs/images/looks). Shard also includes ten Ad templates from Chase's original skill, which have [their own terms](#licence).

## What is free and what costs money

Images and videos are made by paid models through kie.ai, OpenRouter or WaveSpeed, and music and ElevenLabs voices through kie.ai. Shard prices each job before sending it and checks it against your daily cap and your optional limit per job. This applies in the studio, on the command line and when an agent asks.

These parts cost nothing:

- **Planning.** Briefs, shot plans, the checker, scene prompts and price quotes.
- **The studio's planning AI.** Use your ChatGPT subscription through Codex, or a model on your computer through Ollama or LM Studio. With an API key instead, that provider bills you for each message.
- **Character sheets.** The Library writes a ChatGPT prompt. You make the image there and drop it back in.
- **Character voices.** Use your own recording, or [VoiceStudio](https://github.com/debpalash/VoiceStudio), a free voice app that runs on your computer.
- **Finishing.** Joining shots, music mixing, captions, loudness, other aspect ratios and code-drawn graphics, with ffmpeg and Remotion.

## Quick start

You need **Node 22 or newer**. A **provider API key** (start with kie.ai, and add OpenRouter to film scenes) is needed only to generate, and ffmpeg only to finish films. The studio's first page lists what is still missing and how to add it. [docs/setup.md](docs/setup.md) explains each step, with the commands for Windows, and has a troubleshooting table.

1. **Get the code and install the tools.** The installer puts `kie` on your PATH, links the skills into Claude Code, Codex and Kimi when they are installed, and registers the MCP server.

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run shows what it would change first
   ```

2. **Open the studio.** It runs on http://127.0.0.1:4317 and only answers your own machine. You can look around and plan a film without a key. **Open the sample film** puts a small finished film in your projects, with four takes to play and cut.

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. **Add your keys** when you want to generate, then check them. Paste them in the studio under **Settings**. Start with kie.ai, and add OpenRouter for Seedance, which film scenes use. Adding WaveSpeed too gives the best experience. `kie doctor` makes one free request for each key that has a balance to read, and generates nothing. You can also save keys [from a terminal](docs/setup.md#2-save-your-keys).

   ```bash
   kie doctor
   ```

4. **Set a budget.** For example, at most $25 a day and $2 per job:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **Or ask an agent.** Restart Claude Code or Codex and try: *"Plan a 15-second product film for my app, show me the price, and don't generate anything yet."* The MCP page in the studio has the exact setup command for each app.

Your films, takes and spend records stay in `runs/`, and saved references in `library/`. Git ignores both. The [command line guide](cli/README.md#examples) has examples you can run without spending anything.

<details>
<summary><b>Let your coding agent set it up</b></summary>

Paste this into Claude Code, Codex or another coding agent with terminal access. It is told to ask before installing and not to spend anything.

```text
Set up Shard, the motion-design studio at https://github.com/AlexMakesC0de/shard-motion-design-studio, on this computer.

1. Check that Node 22 or newer is installed. If it isn't, tell me how to install it and stop.
2. Clone the repository into a folder I can find (ask me where if unsure), then cd into it.
3. Run `node install.mjs --dry-run`, show me what it would change, and wait for my OK. Then run `node install.mjs`.
4. Tell me to create a kie.ai API key at https://kie.ai and save it myself. On macOS or Linux:
   mkdir -p ~/.config/kie && printf '%s' 'MY_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   On Windows, I paste it in the studio under Settings after step 7, so do steps 6 and 7 first and then step 5.
   Mention that film scenes use Seedance, which needs an OpenRouter key (added under Settings in the studio), and that adding WaveSpeed too gives the best experience.
   Never ask me to paste a key into this chat, and never read or print a key file.
5. When I say it's saved, run `kie doctor` (one free balance check, generates nothing) and show me the result.
6. Ask me for a daily spending limit and a per-job limit, then set them with `kie limits --daily <amount> --per-job <amount>`.
7. Run `npm --prefix web install`, then start the studio with `npm run studio` and give me the address (http://127.0.0.1:4317).
8. If ffmpeg is missing, tell me it's only needed for finishing films and how to install it; don't install it unasked.

Do not generate any image, video or audio, and do not spend money at any step. Finish with a short summary of what was installed and what I can try first.
```

</details>

## Feature status

| Status | Features |
|---|---|
| **Ready** | Studio (Image, Video, films scene by scene, Library, Looks, Skills, spend), AI Influencers and character sheets, the `kie` command line, spending limits, the MCP server for Claude Code and Codex, the skill library, 17 Looks, Remotion graphics templates, the free launch video skill |
| **Experimental** | Openjutsu (beta), WaveSpeed and OpenRouter routes, Claude Desktop (you paste the config yourself), Linux and Windows. Joining shots and adding a title worked on the trailer. Captions, loudness and other aspect ratios pass their tests but have not been tried on a full film. |
| **Planned** | Silent and Loop switches, Next beat and Coverage in Scenes, self-hosted Openjutsu |

Prices come from each provider's page on the date in `cli/models.json` and can go out of date. The command line warns you when they are old. [ROADMAP.md](ROADMAP.md) has the details, and [CONTRIBUTING.md](CONTRIBUTING.md) explains how to help.

## Credits

- **Chase ([@cth9191](https://github.com/cth9191))** made the original [motion-design](https://github.com/cth9191/motion-design) skill this project grew out of: the ten Ad templates, their source prompts and the adaptation guides. If you like them, give his repo a star.
- The Ad templates' source prompts first appeared in a [Higgsfield Marketing Studio article](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day).
- **[Cinetic](https://github.com/Leonxlnx/cinetic) by Leonxlnx** (MIT) made the text, transition and background pieces behind five of the graphics templates: `highlight-line`, `focus-type`, `bar-stack`, `title-cards` and `launch-film`.
- The Claude and OpenAI icons on the MCP page are from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT).

[ATTRIBUTION.md](ATTRIBUTION.md) lists exactly which files came from Chase's repo and from Cinetic.

## Licence

Shard's own code and docs are under the [MIT licence](LICENSE): the studio, the `kie` CLI, the MCP server, the render and finishing engines, the installer, the Looks and their previews, the director guides, the tests and the docs.

The Ad templates and the other files from Chase's repo are **not** covered by the MIT licence. His repo has no licence, so they are his, included here with credit until he grants permission or they are replaced. [ATTRIBUTION.md](ATTRIBUTION.md) lists them. If you redistribute Shard, leave them out or ask him first.

`kie render` uses [Remotion](https://www.remotion.dev), which you install separately and which has its own licence. It is free for individuals and for companies of up to three people. Larger companies need a [paid Remotion licence](https://www.remotion.dev/docs/license).
