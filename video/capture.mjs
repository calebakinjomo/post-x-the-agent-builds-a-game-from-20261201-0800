import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const R = "/home/hatch/workspace/makefun/post-x-the-agent-builds-a-game-from-20261201-0800-scratch/render";
const GAME = "/home/hatch/workspace/makefun/post-x-the-agent-builds-a-game-from-20261201-0800/game/index.html";
const EXE = "/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });

// ---------- Shot 1: hook / prompt typing (4s) ----------
{
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto("file://" + path.join(R, "shot1.html"));
  await page.waitForTimeout(300);
  const len = await page.evaluate(() => window.__len);
  const steps = 9;
  fs.mkdirSync(path.join(R, "s1"), { recursive: true });
  for (let i = 0; i < steps; i++) {
    const n = Math.round((len * (i + 1)) / steps);
    const foot = i === steps - 1;
    await page.evaluate(([n2, f]) => window.__set(n2, f), [n, foot]);
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(R, "s1", `f${String(i).padStart(2, "0")}.png`) });
  }
  // hold the final frame a beat longer (extra copy)
  await page.screenshot({ path: path.join(R, "s1", `f${String(steps).padStart(2, "0")}.png`) });
  await page.close();
  console.log("shot1 done, prompt chars:", len);
}

// ---------- Shot 2: agent working (10s) ----------
{
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto("file://" + path.join(R, "shot2.html"));
  await page.waitForTimeout(300);
  fs.mkdirSync(path.join(R, "s2"), { recursive: true });
  for (let step = 1; step <= 10; step++) {
    await page.evaluate((s) => window.__set(s), step);
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(R, "s2", `f${String(step).padStart(2, "0")}.png`) });
  }
  await page.close();
  console.log("shot2 done");
}

// ---------- Shot 3: REAL gameplay (16s) ----------
{
  const ctx = await browser.newContext({
    viewport: { width: 1080, height: 1920 },
    recordVideo: { dir: path.join(R, "s3"), size: { width: 1080, height: 1920 } },
  });
  const page = await ctx.newPage();
  await page.goto("file://" + GAME);
  await page.waitForTimeout(800);

  const KEYS = { "1,0": "ArrowRight", "-1,0": "ArrowLeft", "0,1": "ArrowDown", "0,-1": "ArrowUp" };
  const TARGET = 50; // score to reach before steering into a wall
  let dead = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 15000) {
    const st = await page.evaluate(() => window.__snake.state());
    if (!st.alive) { dead = true; break; }
    if (st.score >= TARGET) break;
    const h = st.head, f = st.food, d = st.dir;
    // greedy: pick the non-reversing move that most reduces manhattan distance,
    // heavily penalising a move into a wall.
    const cands = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(
      ([x, y]) => !(x === -d.x && y === -d.y)
    );
    let best = null, bestScore = Infinity;
    for (const [x, y] of cands) {
      const nx = h.x + x, ny = h.y + y;
      let s = Math.abs(f.x - nx) + Math.abs(f.y - ny);
      if (nx < 0 || ny < 0 || nx >= 20 || ny >= 20) s += 100;
      if (nx === 0 || ny === 0 || nx === 19 || ny === 19) s += 2; // hug walls less
      if (s < bestScore) { bestScore = s; best = [x, y]; }
    }
    const key = KEYS[best.join(",")];
    if (key && (best[0] !== d.x || best[1] !== d.y)) await page.keyboard.press(key);
    await sleep(120);
  }
  const mid = await page.evaluate(() => window.__snake.state());
  console.log("gameplay mid-state:", JSON.stringify(mid));
  if (mid.alive) {
    // steer into the nearest wall to force game over
    const st = mid;
    const dists = [
      ["ArrowLeft", st.head.x], ["ArrowRight", 19 - st.head.x],
      ["ArrowUp", st.head.y], ["ArrowDown", 19 - st.head.y],
    ].sort((a, b) => a[1] - b[1]);
    for (const [key] of dists) {
      const cur = await page.evaluate(() => window.__snake.state());
      if (!cur.alive) break;
      // only press if it is not a reversal of current dir
      const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const [kx, ky] = map[key];
      if (kx === -cur.dir.x && ky === -cur.dir.y) continue;
      await page.keyboard.press(key);
      await sleep(200);
    }
    await sleep(1200);
  }
  const end = await page.evaluate(() => window.__snake.state());
  console.log("gameplay end-state:", JSON.stringify(end));
  await page.waitForTimeout(1500); // hold the game-over screen
  await ctx.close();
  console.log("shot3 done");
}

await browser.close();
console.log("ALL CAPTURE DONE");
