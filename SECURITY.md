# Security

## Report a problem privately

Please don't open a public issue for a security problem. Use [Report a vulnerability](https://github.com/AlexMakesC0de/shard-motion-design-studio/security/advisories/new) instead. Only the maintainer can see it.

Say what you did, what happened, and your Shard version and operating system. Leave out API keys, even expired ones.

Shard is maintained by one person in spare time, so there is no guaranteed response time.

## Supported versions

Fixes go into the latest release and `main`. Older releases don't get updates.

## What counts

Shard runs on your own computer and spends money through your own API keys. These are the problems that matter most:

- An API key shown in a log, a job record, an error message or the studio page.
- A paid job that gets past the price check, the per-job limit or the daily cap.
- A website or another computer that can reach the studio. It should only answer requests from your own machine.
- An MCP client, a prompt or a skill that can read or write files it should not reach, or run commands.

Problems in kie.ai, WaveSpeed, OpenRouter or another provider should go to that provider.

## If a key leaks

Delete the key on the provider's site and make a new one. Then check the provider's billing page for jobs you did not start.
