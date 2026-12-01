import { chromium } from "playwright-core";
import path from "node:path";

const R = "/home/hatch/workspace/makefun/post-x-the-agent-builds-a-game-from-20261201-0800-scratch/render";
const GAME = "/home/hatch/workspace/makefun/post-x-the-agent-builds-a-game-from-20261201-0800/game/index.html";
const EXE = "/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
const ctx = await browser.newContext({
  viewport: { width: 1080, height: 1920 },
  recordVideo: { dir: path.join(R, "s3"), size: { width: 1080, height: 1920 } },
});
const page = await ctx.newPage();
await page.goto("file://" + GAME);
// steer from the first frame: no idle wait, poll faster than the game tick.
const KEYS = { "1,0": "ArrowRight", "-1,0": "ArrowLeft", "0,1": "ArrowDown", "0,-1": "ArrowUp" };
const TARGET = 40;
function freeArea(st, nx, ny) {
  // flood-fill from (nx,ny) over cells not blocked by the body (tail vacates)
  const blocked = new Set(st.body.slice(0, -1).map((s) => s.x + "," + s.y));
  if (blocked.has(nx + "," + ny)) return 0;
  const seen = new Set([nx + "," + ny]);
  const q = [[nx, ny]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ax = x + dx, ay = y + dy;
      if (ax < 0 || ay < 0 || ax >= 20 || ay >= 20) continue;
      const k = ax + "," + ay;
      if (blocked.has(k) || seen.has(k)) continue;
      seen.add(k); q.push([ax, ay]);
    }
  }
  return seen.size;
}
const t0 = Date.now();
while (Date.now() - t0 < 16000) {
  const st = await page.evaluate(() => window.__snake.state());
  if (!st.alive) break;
  if (st.score >= TARGET) break;
  const h = st.head, f = st.food, d = st.dir;
  const cands = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(
    ([x, y]) => !(x === -d.x && y === -d.y)
  );
  let best = null, bestScore = Infinity;
  for (const [x, y] of cands) {
    const nx = h.x + x, ny = h.y + y;
    if (nx < 0 || ny < 0 || nx >= 20 || ny >= 20) continue; // never drive into a wall
    const area = freeArea(st, nx, ny);
    if (area < st.body.length + 4) continue; // trap: not enough escape room
    const s = Math.abs(f.x - nx) + Math.abs(f.y - ny);
    if (s < bestScore) { bestScore = s; best = [x, y]; }
  }
  if (!best) {
    // survival mode: take the move with the most free space
    let maxA = -1;
    for (const [x, y] of cands) {
      const nx = h.x + x, ny = h.y + y;
      if (nx < 0 || ny < 0 || nx >= 20 || ny >= 20) continue;
      const a = freeArea(st, nx, ny);
      if (a > maxA) { maxA = a; best = [x, y]; }
    }
  }
  if (!best) break; // boxed in: let it die
  const key = KEYS[best.join(",")];
  if (key && (best[0] !== d.x || best[1] !== d.y)) await page.keyboard.press(key);
  await sleep(60);
}
const mid = await page.evaluate(() => window.__snake.state());
console.log("gameplay mid-state:", JSON.stringify(mid));
if (mid.alive) {
  const st = mid;
  const dists = [
    ["ArrowLeft", st.head.x], ["ArrowRight", 19 - st.head.x],
    ["ArrowUp", st.head.y], ["ArrowDown", 19 - st.head.y],
  ].sort((a, b) => a[1] - b[1]);
  for (const [key] of dists) {
    const cur = await page.evaluate(() => window.__snake.state());
    if (!cur.alive) break;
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
await page.waitForTimeout(1500);
await ctx.close();
await browser.close();
console.log("SHOT3 DONE");
