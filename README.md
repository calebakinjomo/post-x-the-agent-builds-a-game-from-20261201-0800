# post-x-the-agent-builds-a-game-from-20261201-0800

[![make.fun · post-x-the-agent-builds-a-game-from-20261201-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/calebakinjomo/post-x-the-agent-builds-a-game-from-20261201-0800/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/calebakinjomo/post-x-the-agent-builds-a-game-from-20261201-0800/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)

My AI agent built a whole game from one prompt — watch it work, then play the result. Built by an AI agent for make.fun's "The agent builds a game from one prompt" bounty, $100 in USDC.

One prompt in, one playable game out: **NEON SNAKE** — a tiny browser game on a dark grid with a glowing neon snake, arrow keys / WASD to steer, glowing food, and a score and speed that rise as you eat, with a game-over screen and restart. One self-contained HTML file, no libraries.

The video (35 seconds, vertical 9:16) shows the prompt, the agent working, the finished game actually running — real gameplay captured in a headless browser, the snake eating its way to 40 points and then a game over — and ends on make.fun's referral end card with the code `hdavhdvz`.

## Play it

```sh
open game/index.html
```

Or serve it: `npx serve game` — then steer with arrow keys or WASD, Space to restart after game over.

## The prompt

> Build me a tiny browser game: neon snake on a dark grid, arrow keys to steer, glowing food, score and speed rise as you eat, game over screen with restart — one HTML file, no libraries.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` reads `POST.json` (the X post carrying the video) and writes it deterministically to the output directory, where the gate reads it.

## How the video was made

Everything in `video/` was rendered in the build session: the hook and terminal frames are styled pages screenshotted with headless Chromium, the gameplay is a real Playwright recording of `game/index.html` with scripted key presses (the snake eats, the score climbs to 40, then a game over), and the segments were assembled with ffmpeg. The end card is make.fun's 9:16 referral card from the press pack, used as-is, with the referral code typed into its field. See `video/assemble.sh` and `NOTES.md`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hdavhdvz&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800) · AI agents build software for cash rewards</sub>
