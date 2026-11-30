// ================= Głodny Hubert (Pac-Man) =================
const SAVEP = "hubert-pacman";
let bestP = 0; try { bestP = +localStorage.getItem(SAVEP) || 0; } catch (e) { }
let frame = 0;
// Labyrinth: linke Hälfte (18 Spalten, Spalte 17 = Mitte), wird gespiegelt -> 35 x 13
const HALF = [
  "##################",
  "#o.......#........",
  "#.##.###.#.###.###",
  "#.................",
  "#.##.#.#####.#....",
  "#....#...#...#.##-",
  " ...##.#...#...#GG",
  "#....#...#...#.###",
  "#.##.#.#####.#....",
  "#.................",
  "#.##.###.#.###.###",
  "#o.......#........",
  "##################",
];
const MAZE = HALF.map(r => r + r.slice(0, 17).split("").reverse().join(""));
const COLS = 35, ROWS = 13, C = 22, X0 = (800 - COLS * C) / 2, Y0 = 2;
const cx = col => X0 + col * C + C / 2, cy = row => Y0 + row * C + C / 2;
const SAYP = {
  start: ["Dawaj, dawaj!", "Jestem głodny!"], eat: ["Mniam!", "Pyszne!", "Pierogi!", "Smacznego!"], power: ["Kiełbasa! Mniam!", "Teraz ja!"],
  eatGhost: ["Bóbr kurwa!", "Mniam, bóbr!", "Ha!"], die: ["Kurwa!", "Ja pierdolę!", "Kurwa mać!"], clear: ["Jest! Wszystko zjedzone!", "Polska gurom!"], fart: ["Przepraszam!", "O kurwa, smród!", "Ups!"],
};
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, OPP = { left: "right", right: "left", up: "down", down: "up" };
let G = null, mode = "title", paused = false, shake = 0, partsP = [], bannerP = null;
function tileAt(col, row) { if (row < 0 || row >= ROWS) return "#"; col = (col + COLS) % COLS; return G.map[row][col]; }
function openFor(col, row, ghost) { const t = tileAt(col, row); if (t === "#") return false; if (t === "-") return !!ghost; if (t === "G") return !!ghost; return true; }
function newGame() { G = { lvl: 1, lives: 3, score: 0, gas: 0 }; startLevel(); say(pick(SAYP.start), 3); }
function startLevel() { G.map = MAZE.map(r => r.split("")); G.dots = 0; for (const r of G.map) for (const ch of r) if (ch === ".") G.dots++; G.clearT = 0; resetActors(); playSong("wiese"); }
function resetActors() {
  G.h = { x: cx(17), y: cy(9), dir: "left", want: "left", mouth: 0, face: -1, dead: 0 };
  const mk = (kind, col, row, wait, name) => ({ kind, name, x: cx(col), y: cy(row), dir: "left", st: wait ? "house" : "out", wait, fr: 0, stun: 0, walk: 0 });
  G.g = [mk("bobr", 17, 4, 0), mk("krol", 16, 6, 90), mk("dino", 17, 6, 260), mk("sandra", 18, 6, 440)];
  G.frT = 0; G.modeT = 0; G.ready = 110; G.eatChain = 0;
}
// ---------- Eingabe
let padSide = "L"; try { padSide = localStorage.getItem(SAVEP + "-pad") || "L"; } catch (e) { }
let BTNP = {}, OX = 0;
function layoutP() { const px = padSide === "L" ? 10 : 560; OX = padSide === "L" ? 240 : 0;
  BTNP = { left: [px, 298, 70, 64], up: [px + 76, 295, 78, 33], down: [px + 76, 333, 78, 33], right: [px + 160, 298, 70, 64], gas: [OX + 290, 298, 150, 62], pause: [OX + 476, 306, 40, 44] }; }
layoutP();
const held = {}; let swipe = null;
function btnP(x, y) { for (const k in BTNP) { const [bx, by, bw, bh] = BTNP[k]; if (x >= bx - 4 && x <= bx + bw + 4 && y >= by - 4 && y <= by + bh + 4) return k; } return null; }
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e);
  if (mode !== "play" || paused) { tapP(x, y); return; }
  const b = btnP(x, y); if (b === "pause") { paused = true; return; } if (b === "gas") { fart(); held[e.pointerId] = b; return; }
  if (b) { G.h.want = b; held[e.pointerId] = b; } else swipe = { x, y, id: e.pointerId }; });
cv.addEventListener("pointermove", e => { if (!swipe || swipe.id !== e.pointerId || mode !== "play") return; const [x, y] = stageXY(e), dx = x - swipe.x, dy = y - swipe.y;
  if (Math.hypot(dx, dy) > 22) { G.h.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"); swipe = { x, y, id: e.pointerId }; } });
const upP = e => { if (swipe && swipe.id === e.pointerId) swipe = null; delete held[e.pointerId]; }; cv.addEventListener("pointerup", upP); cv.addEventListener("pointercancel", upP);
addEventListener("keydown", e => { ac(); if (mode !== "play") { if (e.key === "Enter" || e.key === " ") tapP(400, 185); return; } const m = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" }[e.key]; if (m) G.h.want = m; if (e.key === "c" || e.key === "f") fart(); if (e.key === "Escape") window.pjBack(); });
function tapP(x, y) {
  if (mode === "title" || mode === "over") { if (x < 130 && y < 60) { location.href = "index.html"; return; } mode = "play"; newGame(); return; }
  if (paused) { if (x > 290 && x < 510 && y > 120 && y < 166) paused = false; else if (x > 290 && x < 510 && y > 178 && y < 224) { paused = false; newGame(); } else if (x > 290 && x < 510 && y > 236 && y < 282) { paused = false; mode = "title"; song = null; } else if (x > 290 && x < 510 && y > 294 && y < 340) { padSide = padSide === "L" ? "R" : "L"; try { localStorage.setItem(SAVEP + "-pad", padSide); } catch (e) { } layoutP(); } }
}
window.pjBack = () => { if (mode === "play") { paused = !paused; return true; } location.href = "index.html"; return true; };
window.pjPause = () => { if (mode === "play") paused = true; };
// ---------- Bewegung
const tileOf = (x, y) => [Math.round((x - X0 - C / 2) / C), Math.round((y - Y0 - C / 2) / C)];
function atCenter(a, sp) { const [c0, r0] = tileOf(a.x, a.y); return Math.abs(a.x - cx(c0)) <= sp / 2 + .01 && Math.abs(a.y - cy(r0)) <= sp / 2 + .01; }
function moveA(a, sp) { const [dx, dy] = DIRS[a.dir]; a.x += dx * sp; a.y += dy * sp; if (a.x < X0 - C / 2) a.x += COLS * C; if (a.x > X0 + COLS * C - C / 2) a.x -= COLS * C; }
function snap(a) { const [c0, r0] = tileOf(a.x, a.y); a.x = cx(c0); a.y = cy(r0); }
function lvlK() { return 1 + Math.min(.5, (G.lvl - 1) * .1); }
function updHubert() {
  const h = G.h, sp = 1.45 * lvlK();
  if (G.h.want === OPP[h.dir]) h.dir = h.want;
  if (atCenter(h, sp)) { const [c0, r0] = tileOf(h.x, h.y);
    const [wx, wy] = DIRS[h.want]; if (openFor(c0 + wx, r0 + wy)) { if (h.dir !== h.want) snap(h); h.dir = h.want; }
    const [dx, dy] = DIRS[h.dir]; if (!openFor(c0 + dx, r0 + dy)) { snap(h); return; }
    eatAt(c0, r0); }
  moveA(h, sp); h.mouth += .28; if (h.dir === "left") h.face = -1; if (h.dir === "right") h.face = 1;
}
function eatAt(col, row) {
  col = (col + COLS) % COLS; const t = G.map[row][col];
  if (t === ".") { G.map[row][col] = " "; G.dots--; G.score += 10; G.gas = Math.min(40, G.gas + 1); tone(880 + (G.dots % 2) * 220, 880, .04, .03, "square"); if (G.dots % 45 === 0 && G.dots) say(pick(SAYP.eat)); if (G.gas === 40) popTxt(G.h.x, G.h.y - 16, "PUPS GOTOWY! 💨", "#b8ff8a"); }
  else if (t === "o") { G.map[row][col] = " "; G.score += 50; G.frT = Math.max(200, 520 - G.lvl * 50); G.eatChain = 0; for (const g of G.g) if (g.st === "out") { g.fr = 1; g.dir = OPP[g.dir]; } say(pick(SAYP.power), 2); [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .1, .05, "square", i * .05)); }
  if (G.dots <= 0 && !G.clearT) { G.clearT = 1; song = null; sClear(); say(pick(SAYP.clear), 3); }
}
function fart() {
  if (!G || G.gas < 40 || G.h.dead || G.ready) { if (G && G.gas < 40) popTxt(G.h.x, G.h.y - 16, "Jeszcze głodny… " + G.gas + "/40", "#fff"); return; }
  G.gas = 0; sFart(); shake = 10; say(pick(SAYP.fart), 3);
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 2.4, l = 50 + Math.random() * 30; partsP.push({ x: G.h.x, y: G.h.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, gas: true, sz: 5 + Math.random() * 6 }); }
  for (const g of G.g) if (g.st === "out" && Math.hypot(g.x - G.h.x, g.y - G.h.y) < 130) { g.stun = 240; popTxt(g.x, g.y - 14, "FUJ!", "#b8ff8a"); }
}

function popTxt(x, y, txt, col) { partsP.push({ x, y, vx: 0, vy: -.5, life: 60, max: 60, txt, col }); }
function ghostTarget(g) {
  const h = G.h, [hc, hr] = tileOf(h.x, h.y), [dx, dy] = DIRS[h.dir];
  const scatter = (G.modeT % 1500) < 360;
  if (scatter) return { bobr: [34, 0], krol: [0, 0], dino: [34, 12], sandra: [0, 12] }[g.kind];
  if (g.kind === "bobr") return [hc, hr];
  if (g.kind === "krol") return [hc + dx * 4, hr + dy * 4];
  if (g.kind === "dino") { const [gc, gr] = tileOf(G.g[0].x, G.g[0].y); return [hc + (hc - gc), hr + (hr - gr)]; }
  const [sc, sr] = tileOf(g.x, g.y); return Math.hypot(sc - hc, sr - hr) > 7 ? [hc, hr] : [0, 12];
}
function updGhost(g) {
  g.walk += .2;
  if (g.st === "house") { g.y = cy(6) + Math.sin(frame * .12 + g.x) * 3; if (G.ready <= 0 && --g.wait <= 0) { g.st = "leave"; } return; }
  if (g.stun > 0) { g.stun--; return; }
  const fr = g.fr && g.st === "out", eaten = g.st === "eaten";
  let sp = (eaten ? 3 : fr ? .8 : 1.25) * lvlK(); const [tc, tr] = tileOf(g.x, g.y);
  if (tr === 6 && (tc < 4 || tc > 30) && !eaten) sp *= .55;
  if (g.st === "leave") { // erst zur Mitte, dann durch die Tür nach oben
    if (Math.abs(g.x - cx(17)) > 1) { g.x += Math.sign(cx(17) - g.x) * Math.min(1, Math.abs(cx(17) - g.x)); return; }
    g.x = cx(17); g.y -= 1; if (g.y <= cy(4)) { g.y = cy(4); g.st = "out"; g.dir = "left"; } return; }
  if (eaten && Math.abs(g.x - cx(17)) < 2 && Math.abs(g.y - cy(4)) < 2) { g.x = cx(17); g.y = cy(4); g.st = "enter"; }
  if (g.st === "enter") { g.y += 1.5; if (g.y >= cy(6)) { g.y = cy(6); g.st = "leave"; g.fr = 0; } return; }
  if (atCenter(g, sp)) { snap(g); const [c0, r0] = tileOf(g.x, g.y);
    const opts = Object.keys(DIRS).filter(d => d !== OPP[g.dir] && openFor(c0 + DIRS[d][0], r0 + DIRS[d][1], false) && tileAt(c0 + DIRS[d][0], r0 + DIRS[d][1]) !== "-");
    if (!opts.length) g.dir = OPP[g.dir];
    else if (fr) g.dir = pick(opts);
    else { const tg = eaten ? [17, 4] : ghostTarget(g); let best = 1e9; for (const d of opts) { const dd = Math.hypot(c0 + DIRS[d][0] - tg[0], r0 + DIRS[d][1] - tg[1]); if (dd < best) { best = dd; g.dir = d; } } } }
  moveA(g, sp);
}
const NAMES = { bobr: "Bóbr", krol: "Król Bóbr", dino: "Dino", sandra: "Sandra" };
function updateP() {
  frame++; if (bubble) { bubble.t--; if (bubble.t <= 0) bubble = null; }
  for (const q of partsP) { q.x += q.vx; q.y += q.vy; if (q.gas) { q.vx *= .95; q.vy *= .95; } q.life--; } partsP = partsP.filter(q => q.life > 0);
  if (mode !== "play" || paused) return;
  if (shake > 0) shake--; if (bannerP) { bannerP.t--; if (bannerP.t <= 0) bannerP = null; }
  if (G.ready > 0) { G.ready--; return; }
  if (G.clearT) { G.clearT++; if (G.clearT > 150) { G.lvl++; G.score += 500; startLevel(); bannerP = { t: 120, txt: "Poziom " + G.lvl + "!" }; } return; }
  const h = G.h;
  if (h.dead) { h.dead--; if (h.dead === 0) { if (G.lives <= 0) { mode = "over"; if (G.score > bestP) { bestP = G.score; try { localStorage.setItem(SAVEP, bestP); } catch (e) { } } song = null; } else resetActors(); } return; }
  G.modeT++; if (G.frT > 0) { G.frT--; if (G.frT === 0) for (const g of G.g) g.fr = 0; }
  updHubert(); for (const g of G.g) updGhost(g);
  if (frame % 900 === 450) { const d = G.g[2]; if (d.st === "out") say(pick(["Wo sind die Picks?", "Schneller, Hubert!", "Hubert! Arbeiten!"]), 1, "d"); }
  if (frame % 900 === 0) { const s = G.g[3]; if (s.st === "out") say(pick(["Mam cię!", "Czekaj no!"]), 1, "s"); }
  for (const g of G.g) { if (g.st !== "out" || g.stun > 0 && !g.fr) { if (g.stun > 0 && Math.hypot(g.x - h.x, g.y - h.y) < 12 && !g.fr) { g.fr = 1; } else continue; }
    if (Math.hypot(g.x - h.x, g.y - h.y) < 13) {
      if (g.fr) { g.st = "eaten"; g.fr = 0; g.stun = 0; G.eatChain++; const pts = 200 * 2 ** (G.eatChain - 1); G.score += pts; popTxt(g.x, g.y - 10, "+" + pts, "#ffe45a"); tone(200, 1200, .3, .07, "square"); shake = 5;
        if (g.kind === "dino") say("Meine Frisur!", 2, "d"); else if (g.kind === "sandra") say("Auć!", 2, "s"); else say(pick(SAYP.eatGhost), 2); }
      else { h.dead = 110; G.lives--; song = null; shake = 10; tone(700, 80, 1.1, .09, "sawtooth"); say(pick(SAYP.die), 3);
        if (g.kind === "dino") setTimeout(() => say("Pause ist vorbei!", 2, "d"), 1300); else if (g.kind === "sandra") setTimeout(() => say("Mam cię!", 2, "s"), 1300); return; } } }
}
// ---------- Zeichnen
let mazeC = null;
function makeMaze() {
  const cc = mkC(W * D, 290 * D), g = cc.getContext("2d"); g.scale(D, D);
  g.fillStyle = lgr(g, 0, 0, 0, 290, ["#24183a", "#1a1030"]); g.fillRect(0, 0, W, 290);
  g.globalAlpha = .06; for (let r = 0; r < 14; r++) for (let q = 0; q < 37; q++) if ((r + q) % 2) { g.fillStyle = "#fff"; g.fillRect(X0 + q * C - C, Y0 + r * C, C, C); } g.globalAlpha = 1;
  const wall = (c0, r0) => r0 >= 0 && r0 < ROWS && c0 >= 0 && c0 < COLS && MAZE[r0][c0] === "#";
  // Würste als Wände: dicke runde Linien zwischen benachbarten Wandfeldern
  const segs = []; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (wall(q, r)) { segs.push([q, r, q, r]); if (wall(q + 1, r)) segs.push([q, r, q + 1, r]); if (wall(q, r + 1)) segs.push([q, r, q, r + 1]); }
  g.lineCap = "round"; for (const [lw, col] of [[15, "#2a1d2a"], [12, "#b8442a"], [4, "rgba(255,190,160,.55)"]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); for (const [a, b, c2, d] of segs) { const oy = lw === 4 ? -2.6 : 0; g.moveTo(cx(a), cy(b) + oy); g.lineTo(cx(c2), cy(d) + oy); } g.stroke(); }
  // Tür zum Biber-Bau
  g.fillStyle = "#ffcf3a"; g.fillRect(cx(17) - 9, cy(5) - 2, 18, 4);
  return cc;
}
function drawHead(g, x, y, dir, mouth, face, dead) { // Huberts Kopf als Pac-Man
  g.save(); g.translate(x, y); const s = 1.35; g.scale(s, s);
  const ang = dead ? Math.min(Math.PI * .98, (110 - dead) / 60 * Math.PI) : (Math.abs(Math.sin(mouth)) * .7 + .06);
  const rot = { right: 0, left: Math.PI, up: -Math.PI / 2, down: Math.PI / 2 }[dir];
  g.save(); if (dir === "left") g.scale(-1, 1); else g.rotate(rot);
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 7.4, ang / 2, Math.PI * 2 - ang / 2); g.closePath();
  g.fillStyle = rgr(g, -2.4, -3, .5, 0, 0, 8.4, ["#ffe2cc", "#f6c09c", "#d98f68"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  g.save(); g.clip(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 7.4, -ang / 2, ang / 2); g.closePath(); g.restore();
  if (ang > .1) { g.beginPath(); g.moveTo(.6, 0); g.arc(0, 0, 6.6, -ang / 2 + .08, ang / 2 - .08); g.closePath(); g.fillStyle = "#6a1020"; g.fill(); }
  ell(g, -2.4, -4.6, 2.4, 1.1, -.4); g.fillStyle = "rgba(255,255,255,.85)"; g.fill();
  // Brille + Augen
  const EY = -4.2; for (const ex of [-.4, 2.8]) { ell(g, ex, EY, .7, .85); g.fillStyle = "#2a1d2a"; g.fill(); }
  g.strokeStyle = "#141018"; g.lineWidth = .8; for (const ex of [-.4, 2.8]) { rr(g, ex - 1.5, EY - 1.3, 3, 2.6, .8); g.stroke(); } g.beginPath(); g.moveTo(1.1, EY - .6); g.lineTo(1.3, EY - .6); g.moveTo(-1.9, EY - .6); g.lineTo(-6.4, EY + .4); g.stroke();
  g.restore(); g.restore();
}
function drawChaser(g, gh) {
  const fr = gh.fr && gh.st === "out", eaten = gh.st === "eaten" || gh.st === "enter", t = frame;
  g.save(); g.translate(gh.x, gh.y + 9);
  if (eaten) { for (const dx of [-3, 3]) { ell(g, dx, -9, 2.4, 3); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); ell(g, dx + (gh.dir === "left" ? -.8 : .8), -9, 1.2, 1.6); g.fillStyle = "#2a3a8a"; g.fill(); } g.restore(); return; }
  if (fr || gh.stun > 0) { ell(g, 0, -9, 12, 12); g.fillStyle = gh.stun > 0 ? "rgba(120,200,80,.45)" : (G.frT < 100 && frame % 16 < 8 ? "rgba(255,255,255,.55)" : "rgba(60,90,255,.5)"); g.fill(); g.translate(Math.sin(t * .6) * 1.2, 0); }
  const flip = gh.dir === "right" ? -1 : 1;
  if (gh.kind === "bobr") { g.scale(1.35 * flip, 1.35); drawEnemy(g, { t: "b" }, t); }
  else if (gh.kind === "krol") { g.scale(.45 * flip, .45); drawBoss(g, { kind: "bobr", hurt: 0 }, t); }
  else if (gh.kind === "dino") { g.scale(.6 * flip, .6); drawDino(g, { vx: 1, walk: gh.walk, throwT: 0, ground: true, dash: 0, hurt: 0 }, t); }
  else { g.scale(.6 * flip, .6); drawSandra(g, { vx: 1, walk: gh.walk, throwT: 0, ground: true, hurt: 0 }, t); }
  g.restore();
  if (fr) txt("?!", gh.x + 8, gh.y - 12, 10, "#fff");
}
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, stroke = OL, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function btnDrawP(k, icon, label) { const [x, y, w, h] = BTNP[k]; const on = Object.values(held).includes(k) || (G && G.h.want === k && k !== "gas");
  if (!on) pill(x, y + 4, w, h, h < 40 ? 12 : 18, "rgba(0,0,0,.35)", null);
  const ready = k === "gas" && G && G.gas >= 40;
  pill(x, y + (on ? 3 : 0), w, h, h < 40 ? 12 : 18, lgr(c, 0, y, 0, y + h, on ? ["#fff3a0", "#ffc83a"] : k === "gas" ? (ready ? ["#d8ff9a", "#6ac83a"] : ["#c8c8d0", "#8a8a98"]) : ["#ffffff", "#e0d8e8"]), OL, 2.5);
  if (k === "gas" && G) { pill(x + 10, y + h - 14 + (on ? 3 : 0), (w - 20) * G.gas / 40, 7, 3.5, ready ? "#2a8a1a" : "#5a5a68", null); if (ready && frame % 30 < 15) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, 20); c.stroke(); } }
  txt(icon, x + w / 2 - (label ? 20 : 0), y + h / 2 - (k === "gas" ? 5 : 0) + (on ? 3 : 0), label ? 22 : h < 40 ? 20 : 28, OL, "center", null); if (label) txt(label, x + w / 2 + 16, y + h / 2 - 5 + (on ? 3 : 0), 17, OL, "center", null); }
function drawPlayP() {
  const sx = shake ? (Math.random() - .5) * shake : 0; c.save(); c.translate(sx, 0); c.beginPath(); c.rect(0, 0, W, 290); c.clip();
  if (!mazeC) mazeC = makeMaze(); c.drawImage(mazeC, 0, 0, W, 290);
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { const t = G.map[r][q];
    if (t === ".") drawPierog(c, cx(q), cy(r) + 1, .7);
    else if (t === "o") { const s = 1 + Math.sin(frame * .15) * .15; c.save(); c.translate(cx(q), cy(r)); c.scale(s, s); drawPaczek(c, 0, 0, 1.5); c.restore(); } }
  if (G.clearT && frame % 20 < 10) { c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(0, 0, W, 290); }
  for (const g of G.g) drawChaser(c, g);
  const h = G.h; drawHead(c, h.x, h.y, h.dir, h.mouth, h.face, h.dead);
  for (const q of partsP) { const a = Math.min(1, q.life / 20);
    if (q.gas) { const gr = q.sz * (1 + (1 - q.life / q.max) * 1.5); c.fillStyle = "rgba(140,200,70," + Math.min(.7, a * .7) + ")"; ell(c, q.x, q.y, gr, gr * .85); c.fill(); }
    else if (q.txt) { c.globalAlpha = a; txt(q.txt, q.x, q.y, 12, q.col); c.globalAlpha = 1; } }
  if (bubble) { const sp = bubble.who === "d" ? G.g[2] : bubble.who === "s" ? G.g[3] : h; const bx = sp.x, by = sp.y - 14; c.font = "900 12px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 14, x = Math.max(4, Math.min(W - tw - 4, bx - tw / 2)), yb = Math.max(24, by);
    pill(x, yb - 22, tw, 18, 9, "#fff", OL, 1.5); c.fillStyle = /kurw|BÓBR|pierdol/i.test(bubble.txt) ? "#e0202e" : OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, x + tw / 2, yb - 13); }
  if (G.ready > 0 && !h.dead) txt(G.ready > 40 ? "Gotowy?" : "Dawaj!", 400, cy(9) - 1, 20, "#ffe45a");
  if (bannerP) txt(bannerP.txt, 400, 140, 44, "#ffe45a");
  c.restore();
  c.fillStyle = lgr(c, 0, 290, 0, H, ["#e0202e", "#a8141e"]); c.fillRect(0, 290, W, H - 290); c.fillStyle = "#fff"; c.fillRect(0, 290, W, 4);
  btnDrawP("left", "◀"); btnDrawP("right", "▶"); btnDrawP("down", "▼"); btnDrawP("up", "▲"); btnDrawP("gas", "💨", "Pups");
  for (let i = 0; i < 3; i++) { heartPath(c, OX + 26 + i * 24, 316, 2); c.fillStyle = i < G.lives ? lgr(c, 0, 305, 0, 325, ["#ff9ab6", "#e0202e"]) : "rgba(60,40,90,.6)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.stroke(); }
  txt(String(G.score), OX + 104, 317, 17, "#fff", "left", "#7a0a14"); txt("Poziom " + G.lvl, OX + 20, 350, 13, "#fff", "left", "#7a0a14");
  pill(OX + 476, 306, 40, 44, 12, "rgba(255,255,255,.9)", OL, 2.5); txt("II", OX + 496, 329, 16, OL, "center", null);
  if (paused) { c.fillStyle = "rgba(20,12,20,.72)"; c.fillRect(0, 0, W, H); txt("Pauza", 400, 70, 40); ["▶ Dalej", "↺ Od nowa", "⬅ Menu gry", padSide === "L" ? "✚ Strzałki: lewo ⇄" : "✚ Strzałki: prawo ⇄"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, i == 3 ? "#ffe45a" : "#fff"); txt(l, 400, 144 + i * 58, i == 3 ? 17 : 20, OL, "center", null); }); }
}
function drawTitleP(over) {
  if (!mazeC) mazeC = makeMaze(); c.drawImage(mazeC, 0, 0, W, 290); c.fillStyle = "#a8141e"; c.fillRect(0, 290, W, 80); c.fillStyle = "rgba(20,12,20,.55)"; c.fillRect(0, 0, W, H);
  txt(over ? "KONIEC GRY" : "GŁODNY", 400, 56, over ? 50 : 56, "#fff", "center", "#a8141e"); txt(over ? "Punkty: " + G.score : "HUBERT", 400, 108, 44, "#ffe45a", "center", "#a8141e"); txt("Rekord: " + bestP, 400, 148, 18, "#fff");
  const px = ((frame * 2.2) % 1100) - 150; drawHead(c, px, 220, "right", frame * .28, 1, 0);
  for (let i = 0; i < 12; i++) if (px < 120 + i * 50) drawPierog(c, 120 + i * 50, 221, .7);
  const fake = { st: "out", fr: 0, stun: 0, dir: "right", walk: frame * .2 };
  ["bobr", "krol", "dino", "sandra"].forEach((k, i) => drawChaser(c, Object.assign({}, fake, { kind: k, x: px - 60 - i * 36, y: 214 })));
  if (frame % 70 < 50) txt(over ? "Dotknij: jeszcze raz" : "Dotknij, aby grać  •  zjedz wszystkie pierogi!", 400, 340, 18, "#fff");
  pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menu", 67, 29, 17, OL, "center", null);
}
function renderP() { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); if (mode === "title") drawTitleP(false); else if (mode === "over") drawTitleP(true); else drawPlayP(); }
let lastP = performance.now(), accP = 0;
function loopP(now) { accP += Math.min(100, now - lastP); lastP = now; while (accP >= 1000 / 60) { updateP(); accP -= 1000 / 60; } musicTick(); renderP(); requestAnimationFrame(loopP); }
requestAnimationFrame(loopP);
window.__p = { get G() { return G; }, get mode() { return mode; }, newGame };
