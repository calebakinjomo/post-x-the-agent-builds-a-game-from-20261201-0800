# NOTES — creative decisions (decided in the build session, Mon 2026-12-01)

## The creative

The bounty is literally "the agent builds a game from one prompt", so the
prompt IS the hook. The video opens on the prompt itself — big neon
"ONE PROMPT. ONE GAME." over a phone card with the prompt typed out line by
line — because a viewer scrolling X decides in ~2 seconds whether to stay,
and the premise (one sentence → one playable game) is the whole pitch.

Why this shape, shot by shot:

1. **0–4s — the hook / the prompt.** The full prompt on screen, typed out.
   Nothing to explain: you read it, you get the bet. Ends on
   "Watch my AI agent build it."
2. **4–14s — the agent working.** A rendered terminal: the build steps ticking
   off (canvas + grid, snake + food, score + speed, game-over + restart),
   a file tree, then a "✓ GAME BUILT" flash. There is no X display and no
   screen recorder on this VM, so these frames are rendered by the agent
   in-session with headless Chromium — a generator the agent drives, which
   the rules allow. The steps shown are the real steps the game was built
   with, not invented ones.
3. **14–28s — the finished game RUNNING.** Real gameplay, not a mockup:
   headless Chromium plays NEON SNAKE with scripted key presses, the snake
   eats four glowing foods (score 0 → 40, speed 1.0× → 2.7×), then drives
   into a wall for a real game-over screen. This is the proof the prompt
   worked — the payoff the first two shots promise.
4. **28–35s — the end card.** make.fun's 9:16 referral end card, used as-is
   from the press pack (sha256-verified against the manifest), laid over the
   frozen last gameplay frame, with the referral code `hdavhdvz` typed into
   its field in JetBrains Mono Bold, plus "Come build on make.fun".

## Why NEON SNAKE

A snake game reads instantly at phone size: one bright thing moving, one
bright thing to eat, a number going up. No tutorial needed, no audio needed,
and the score + speed counters on screen prove the game is real and
responding. One self-contained HTML file, zero libraries — exactly what the
prompt asked for.

## Honest notes

- The "agent working" frames are rendered animation, not a literal screen
  recording (no display exists on this VM). The gameplay is a real recording
  of the real game running.
- The video is silent (X accepts silent video); no cheap tone bed was added.
- The video file itself is not in this repo — it goes to X as a native
  upload. Build scripts live in `video/`.
