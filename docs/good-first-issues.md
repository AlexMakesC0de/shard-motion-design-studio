# Good first contributions

Small, well-defined tasks for a first pull request. None of them needs an API key or spends money. Comment on an issue, or open one naming the task, before you start, so two people don't do the same one.

## Docs

- **Bring a translated README up to date.** The six translations (`README.zh-CN.md`, `README.es.md`, `README.ja.md`, `README.ko.md`, `README.pt-BR.md`, `README.de.md`) can fall behind `README.md`. Compare the "Quick start" step about keys and the paragraph about kie.ai, OpenRouter and WaveSpeed, which changed in 0.7.0. Pick one language you read well.
- **Try the setup on Linux or Windows.** Shard is developed on macOS, and the tests run on all three systems. Nobody has reported making a whole film on Linux or Windows. Follow [docs/setup.md](setup.md), open the sample film, cut and export it, and report or fix what breaks. This needs ffmpeg and no API key.

## Studio and CLI

- **Warn when words contradict a pick.** For example "pull out" typed under a Push in camera chip. See item 6 in [improvements.md](improvements.md).

## MCP

- **Keep an agent from wiping stage picks.** When `save_scene` (`mcp/scenes.mjs`) resends a scene's stages without their picks, keep the picks unless the agent asks to remove them. See item 7 in [improvements.md](improvements.md).

Before you open the pull request, read [CONTRIBUTING.md](../CONTRIBUTING.md) and run the tests it lists.
