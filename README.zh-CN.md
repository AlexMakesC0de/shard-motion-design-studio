<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**用 AI 视频模型制作影片的免费工作室。它在你自己的电脑上运行，生成任何内容之前都会先显示价格。**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · **简体中文** · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md)

<sub>本文是翻译版本。如有出入，以英文版 <a href="README.md">README.md</a> 为准。</sub>

[网站](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [免费试用](#免费试用) · [哪些免费，哪些收费](#哪些免费哪些收费) · [快速开始](#快速开始) · [功能状态（英文）](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="Shard 预告片：草地上的画家、忍者、铁匠和飞行员各说一句话的一部分，然后 Shard 标志出现在云层之上" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">观看有声版（19 秒）。</a></b> 在 Shard 中用四个 Seedance 2.5 镜头制作。成片用到的四条素材花费 4.48 美元，加上未采用的草稿共 6.72 美元。</sub></p>

Shard 包含网页工作室、命令行工具和 MCP 服务器，三者共用同一批影片、同一个素材库和同一套支出上限。你可以自己逐个镜头规划、生成和剪辑影片，也可以让 Claude Code 或 Codex 来做。

Shard 把生成任务发送到 [kie.ai](https://kie.ai)，只需一个 API 密钥就能使用 Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno 等模型。其中许多模型也可以通过 [WaveSpeed](https://wavespeed.ai) 和 [OpenRouter](https://openrouter.ai) 使用。一个密钥就能开始，但全部添加最方便：Shard 会把每个任务发送到最便宜的服务，当它不接受任务时再改用下一个。Shard 本身免费。生成内容需要在其中至少一个服务里有余额，费用由你直接付给该服务。

Shard 在 macOS 上开发。测试也会在 Linux 上运行；除少数需要 Unix 工具或文件链接的测试外，也会在 Windows 上运行。但目前还没有人反馈在这两个系统上做完过一整部影片。

## 免费试用

一条命令即可把 Shard 的发布视频 skill 添加到 Claude Code、Codex 或其他智能体。需要 Node 22 或更新版本以及 git。不需要 API 密钥，也不花钱。

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

在智能体中打开你的项目，然后说：

> 为这个项目做一个发布视频。

智能体会阅读项目、编写场景、给你看每个场景的画面，然后在你的电脑上渲染出 MP4。文字、数字、截图和标志都用代码绘制，所以会和你提供的内容完全一致。

<p align="center"><img src="docs/images/product/launch-video.webp" alt="用该 skill 制作的 Shard 发布视频" width="100%"><br><sub>Shard 自己的发布视频，用这个 skill 由六个场景制成，没有花钱。</sub></p>

首次运行会下载渲染器，需要几分钟和约 700 MB 空间。渲染器使用 [Remotion](https://www.remotion.dev/docs/license)，个人和不超过三人的公司可免费使用。

如果还想用 AI 视频模型制作影片，请安装[完整的工作室](#快速开始)。

## 功能一览

<p align="center"><img src="docs/images/product/demo.gif" alt="Shard 工作室演示" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video。</b>选择一个 Look，从素材库添加参考，生成之前先看到价格。</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers。</b>用几个选项创建一张脸，再制作角色设定图，让同一个人在每个镜头里保持一致。</td>
  </tr>
</table>

- **Films。** 写简报、规划镜头、用静帧做分镜、生成每个镜头、检查素材并剪辑成片。
- **Library。** 保存角色、产品和地点，在任何镜头中重复使用。
- **Openjutsu**（测试版）。替换视频片段中的人物、服装、物体或背景。
- **Skills。** 把常用的智能体 skill 放在一处，以斜杠命令、MCP 提示词的形式使用，或直接在工作室中使用。
- **图形。** 标题、标志和数字用 Remotion 以代码绘制，写什么就显示什么。

共有 17 种 Look。每一种都会为镜头设定摄影机、光线、色彩、节奏和声音，适用于任何视频模型。

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[查看全部 17 张预览](docs/images/looks)。Shard 还包含来自 Chase 原始 skill 的十个广告模板，它们有[单独的条款](#许可证)。

## 哪些免费，哪些收费

图片、视频、音乐和 ElevenLabs 配音由付费模型通过 kie 生成。Shard 会在发送每个任务之前计算价格，并与你的每日上限和可选的单任务上限进行核对。在工作室、命令行以及由智能体发起时都是如此。

以下部分不花钱：

- **规划。** 简报、镜头计划、检查、场景提示词和报价。
- **工作室的规划 AI。** 通过 Codex 使用你的 ChatGPT 订阅，或通过 Ollama、LM Studio 使用你电脑上的模型。如果使用 API 密钥，则由该服务商按消息收费。
- **角色设定图。** 素材库会写好 ChatGPT 提示词，你在那里生成图片后再放回来。
- **角色声音。** 使用你自己的录音，或 [VoiceStudio](https://github.com/debpalash/VoiceStudio)，这是一款在你电脑上运行的免费语音应用。
- **后期。** 拼接镜头、混合音乐、字幕、响度、其他画面比例和代码绘制的图形，使用 ffmpeg 和 Remotion。

## 快速开始

你需要 **Node 22 或更新版本**。**kie.ai API 密钥**只在生成时需要，ffmpeg 只在后期制作时需要。工作室的首页会列出还缺什么以及如何添加。[docs/setup.md](docs/setup.md)（英文）解释了每一步，并包含 Windows 的命令。

1. **获取代码并安装工具。** 安装程序会把 `kie` 加入 PATH，把 skill 链接到已安装的 Claude Code、Codex 和 Kimi，并注册 MCP 服务器。

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run 先显示会改动什么
   ```

2. **打开工作室。** 它运行在 http://127.0.0.1:4317，只响应你自己的电脑。没有密钥也可以四处看看并规划影片。点击 **Open the sample film** 会添加一部已完成的小影片，其中有四条素材可以播放和剪辑。

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. 想要生成时，**添加你的 kie.ai 密钥**并检查它。`kie doctor` 只做一次免费的余额查询，不会生成任何内容。

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **设置预算。** 例如每天最多 25 美元，每个任务最多 2 美元：

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **或者交给智能体。** 重启 Claude Code 或 Codex，然后试试：*“为我的应用规划一部 15 秒的产品影片，告诉我价格，先不要生成任何内容。”* 工作室的 MCP 页面有每个应用的具体设置命令。

你的影片、素材和支出记录保存在 `runs/`，已保存的参考保存在 `library/`。Git 会忽略这两个文件夹。[命令行指南](cli/README.md#examples)（英文）中有不花钱就能运行的示例。

你的编程智能体可以代为安装：[英文 README](README.md#quick-start) 中有一段可直接粘贴的提示词。

## 致谢

- **Chase（[@cth9191](https://github.com/cth9191)）** 制作了最初的 [motion-design](https://github.com/cth9191/motion-design) skill，本项目由此发展而来：十个广告模板、它们的原始提示词以及改编指南。如果你喜欢，请给他的仓库点个星。
- 广告模板的原始提示词最早发表在一篇 [Higgsfield Marketing Studio 文章](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day)中。
- **Leonxlnx 的 [Cinetic](https://github.com/Leonxlnx/cinetic)**（MIT）提供了五个图形模板所用的文字、转场和背景组件：`highlight-line`, `focus-type`, `bar-stack`, `title-cards` 和 `launch-film`。
- MCP 页面上的 Claude 和 OpenAI 图标来自 [LobeHub Icons](https://github.com/lobehub/lobe-icons)（MIT）。

[ATTRIBUTION.md](ATTRIBUTION.md) 列出了哪些文件来自 Chase 的仓库和 Cinetic。

## 许可证

Shard 自己的代码和文档采用 [MIT 许可证](LICENSE)。

广告模板和来自 Chase 仓库的其他文件**不**在 MIT 许可证范围内。他的仓库没有许可证，因此这些文件归他所有。它们在此注明出处并保留，直到他给予许可或被替换为止。如果你要再分发 Shard，请去掉这些文件或先征得他的同意。

`kie render` 使用 [Remotion](https://www.remotion.dev)，需要单独安装，并有自己的许可证。超过三人的公司需要[付费的 Remotion 许可证](https://www.remotion.dev/docs/license)。
