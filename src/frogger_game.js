// ================= Hubert przez ulicę (Frogger) =================
const SAVEF = "hubert-ulica";
let bestF = 0; try { bestF = +localStorage.getItem(SAVEF) || 0; } catch (e) { }
let frame = 0;
const RH = 26, TOP = 4, COLW = 32, rowY = r => TOP + r * RH; // Reihe r: Oberkante
const SLOTS = [80, 240, 400, 560, 720];
const SAYF = {
  car: ["Kurwa!", "Ja pierdolę!", "O kurwa!", "Kurwa mać!"], water: ["Kurwa, mokro!", "Ratunku!", "Jezus Maria!"], goal: ["Piwko!", "Jest! Piwko!", "Na zdrowie!"],
  step: ["Dawaj!", "Uwaga!", "Spokojnie..."], bobr: ["Bóbr kurwa!", "BÓBR KURWA!"], time: ["Za wolno!", "O matko!"], all: ["Polska gurom!", "Wszystkie sklepy!"], pier: ["Pierogi!", "Mniam!"],
};
// Spuren: typ, Richtung, Tempo, Objekt-Art, Länge in Pixel, Anzahl
const LANES = {
  1: { river: 1, dir: 1, sp: .9, kind: "log", len: 110, n: 3 },
  2: { river: 1, dir: -1, sp: 1.1, kind: "bobr", len: 84, n: 3 },
  3: { river: 1, dir: 1, sp: .7, kind: "saus", len: 150, n: 2 },
  4: { river: 1, dir: -1, sp: .8, kind: "bobr", len: 112, n: 3 },
  6: { road: 1, dir: -1, sp: 1.0, kind: "bus", len: 112, n: 2 },
  7: { road: 1, dir: 1, sp: 1.7, kind: "maluch", len: 42, n: 3 },
  8: { road: 1, dir: -1, sp: .55, kind: "traktor", len: 54, n: 3 },
  9: { road: 1, dir: 1, sp: 1.25, kind: "polonez", len: 56, n: 3 },
};
let G = null, mode = "title";
function newGame() { G = { lvl: 1, lives: 3, score: 0, filled: [0, 0, 0, 0, 0], objs: {}, pier: null, over: false }; setupLevel(); newLife(); playSong("wiese"); say(pick(["Dawaj, dawaj!", "No to jedziemy!"]), 3); }
function setupLevel() {
  const k = 1 + (G.lvl - 1) * .22;
  for (const r in LANES) { const L = LANES[r], arr = []; const span = 800 + L.len + 60, gap = span / L.n;
    for (let i = 0; i < L.n; i++) arr.push({ x: i * gap + hash(+r, i) * gap * .35 - L.len, len: L.len, sub: 0, phase: hash(i, +r) * 400 | 0, dive: L.kind === "bobr" && i === 0 });
    G.objs[r] = { L, sp: L.sp * k, arr, span }; }
  G.pier = { r: 5, x: 100 + Math.random() * 600, t: 0 };
}
function newLife() { G.h = { x: 400, r: 10, fx: 400, fy: rowY(10), hop: 0, from: null, face: 1, dead: 0, how: "", best: 10 }; G.time = 30 * 60; }
// ---------- Eingabe
const BTNF = { left: [12, 298, 96, 62], right: [116, 298, 96, 62], down: [560, 298, 104, 62], up: [674, 290, 116, 74] };
const keysF = {}; let swipe = null;
function btnF(x, y) { for (const k in BTNF) { const [bx, by, bw, bh] = BTNF[k]; if (x >= bx - 6 && x <= bx + bw + 6 && y >= by - 6 && y <= by + bh + 6) return k; } return null; }
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e);
  if (mode !== "play") { tapF(x, y); return; }
  if (x > 486 && x < 540 && y > 296 && y < 336) { paused = !paused; return; }
  if (paused) { tapF(x, y); return; }
  const b = btnF(x, y); if (b) { move(b); keysF[e.pointerId] = b; } else swipe = { x, y, id: e.pointerId }; });
cv.addEventListener("pointerup", e => { if (swipe && swipe.id === e.pointerId) { const [x, y] = stageXY(e), dx = x - swipe.x, dy = y - swipe.y;
  if (Math.hypot(dx, dy) < 18) move("up"); else if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left"); else move(dy > 0 ? "down" : "up"); } swipe = null; delete keysF[e.pointerId]; });
addEventListener("keydown", e => { ac(); if (mode !== "play") { if (e.key === "Enter" || e.key === " ") tapF(400, 185); return; } const m = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" }[e.key]; if (m && !e.repeat) move(m); if (e.key === "Escape") window.pjBack(); });
let paused = false;
function move(dir) {
  const h = G.h; if (!h || h.dead || h.hop || paused) return;
  let nx = h.x, nr = h.r;
  if (dir === "up") nr--; else if (dir === "down") nr++; else if (dir === "left") { nx -= COLW; h.face = -1; } else { nx += COLW; h.face = 1; }
  if (nr > 10 || nr < 0 || nx < 14 || nx > 786) return;
  h.from = { x: h.x, r: h.r }; h.x = nx; h.r = nr; h.hop = 9;
  tone(420, 760, .07, .05, "square"); tone(260, 300, .05, .03, "triangle");
  if (nr < h.best) { h.best = nr; G.score += 10; if (Math.random() < .08) say(pick(SAYF.step)); }
}
// ---------- Logik
function hitObj(r, x) { const O = G.objs[r]; if (!O) return null; for (const o of O.arr) { const ox = o.x; if (x > ox + 4 && x < ox + o.len - 4) return o; } return null; }
function die(how) { const h = G.h; if (h.dead) return; h.dead = 70; h.how = how; G.lives--; shake = 8;
  if (how === "car") { noise(.3, .25, 500); tone(300, 80, .4, .1, "sawtooth"); say(pick(SAYF.car), 3); }
  else if (how === "water") { noise(.5, .25, 1200, 0, .5); say(pick(SAYF.water), 3); for (let i = 0; i < 14; i++) partsF.push({ x: h.x, y: rowY(h.r) + 14, vx: (Math.random() - .5) * 3, vy: -1 - Math.random() * 2.5, life: 40, col: "#bfe8ff" }); }
  else if (how === "time") say(pick(SAYF.time), 3); else say(pick(SAYF.car), 3); }
let shake = 0, partsF = [], goalT = 0, bannerF = null;
function updateF() {
  frame++; if (bubble) { bubble.t--; if (bubble.t <= 0) bubble = null; }
  if (mode !== "play" || paused) return;
  if (shake > 0) shake--; if (bannerF) { bannerF.t--; if (bannerF.t <= 0) bannerF = null; }
  for (const r in G.objs) { const O = G.objs[r]; for (const o of O.arr) { o.x += O.L.dir * O.sp; if (O.L.dir > 0 && o.x > 800 + 30) o.x -= O.span; if (O.L.dir < 0 && o.x + o.len < -30) o.x += O.span;
    if (o.dive) { const t = (frame + o.phase) % 420; o.sub = t < 260 ? 0 : t < 290 ? (t - 260) / 30 : t < 380 ? 1 : 1 - (t - 380) / 40; } } }
  for (const q of partsF) { q.x += q.vx; q.y += q.vy; q.vy += .15; q.life--; } partsF = partsF.filter(q => q.life > 0);
  const h = G.h;
  if (h.dead) { h.dead--; if (h.dead === 0) { if (G.lives <= 0) gameOver(); else newLife(); } return; }
  G.time--; if (G.time <= 0) { die("time"); return; }
  if (h.hop) { h.hop--; if (h.hop === 0) land(); }
  else if (LANES[h.r] && LANES[h.r].river) { const O = G.objs[h.r]; h.x += O.L.dir * O.sp; if (h.x < 6 || h.x > 794) die("water"); else checkRiver(); }
  if (LANES[h.r] && LANES[h.r].road && !h.dead) for (const o of G.objs[h.r].arr) if (h.x + 7 > o.x + 3 && h.x - 7 < o.x + o.len - 3) { die("car"); break; }
  // Biber in der Nähe
  if (h.r === 5 && frame % 300 === 0 && Math.random() < .4) say(pick(SAYF.bobr), 1);
  if (G.pier && !h.hop && h.r === G.pier.r && Math.abs(h.x - G.pier.x) < 16) { G.score += 50; tone(988, 988, .05, .045); tone(1319, 1319, .14, .045, "square", .05); say(pick(SAYF.pier), 2); G.pier = null; setTimeout(() => { if (G && !G.over) G.pier = { r: 5, x: 60 + Math.random() * 680, t: 0 }; }, 6000); }
  const hx = h.hop ? h.from.x + (h.x - h.from.x) * (1 - h.hop / 9) : h.x, hy = h.hop ? rowY(h.from.r) + (rowY(h.r) - rowY(h.from.r)) * (1 - h.hop / 9) : rowY(h.r);
  h.fx = hx; h.fy = hy - (h.hop ? Math.sin((1 - h.hop / 9) * Math.PI) * 8 : 0);
}
function checkRiver() { const h = G.h, o = hitObj(h.r, h.x); if (!o || o.sub > .6) die("water"); }
function land() {
  const h = G.h;
  if (h.r === 0) { const i = SLOTS.findIndex(sx => Math.abs(h.x - sx) < 26);
    if (i < 0 || G.filled[i]) { die("bush"); return; }
    G.filled[i] = 1; G.score += 100 + Math.floor(G.time / 60) * 5; [523, 659, 784, 1046].forEach((f, k) => tone(f, f, .12, .06, "square", k * .08)); say(pick(SAYF.goal), 3);
    for (let k = 0; k < 12; k++) partsF.push({ x: SLOTS[i], y: rowY(0) + 10, vx: (Math.random() - .5) * 3, vy: -2 - Math.random() * 2, life: 40, col: ["#ffe45a", "#fff", "#e0202e"][k % 3] });
    if (G.filled.every(Boolean)) { G.lvl++; G.score += 500; G.filled = [0, 0, 0, 0, 0]; setupLevel(); bannerF = { t: 150, txt: "Poziom " + G.lvl + "!" }; setTimeout(() => say(pick(SAYF.all), 3), 300); sClear(); }
    newLife(); return; }
  if (LANES[h.r] && LANES[h.r].river) checkRiver();
}
function gameOver() { G.over = true; mode = "over"; if (G.score > bestF) { bestF = G.score; try { localStorage.setItem(SAVEF, bestF); } catch (e) { } } song = null; tone(600, 90, .9, .08); say("Kurwa mać...", 3); }
function tapF(x, y) {
  if (mode === "title") { if (x < 130 && y < 60) { location.href = "index.html"; return; } mode = "play"; newGame(); return; }
  if (mode === "over") { if (x < 130 && y < 60) { location.href = "index.html"; return; } mode = "play"; newGame(); return; }
  if (paused) { if (x > 290 && x < 510 && y > 120 && y < 166) paused = false; else if (x > 290 && x < 510 && y > 178 && y < 224) { paused = false; newGame(); } else if (x > 290 && x < 510 && y > 236 && y < 282) { paused = false; mode = "title"; song = null; } }
}
window.pjBack = () => { if (mode === "play") { paused = !paused; return true; } location.href = "index.html"; return true; };
window.pjPause = () => { if (mode === "play") paused = true; };
// ---------- Fahrzeuge & Fluss (Ursprung: linke obere Ecke der Reihe, Länge len)
function wheel(g, x, y, r) { ell(g, x, y, r, r); g.fillStyle = "#222"; g.fill(); ell(g, x, y, r * .45, r * .45); g.fillStyle = "#c8c8d0"; g.fill(); }
function drawVehicle(g, kind, x, y, len, dir) {
  g.save(); g.translate(x + len / 2, y); if (dir < 0) g.scale(-1, 1); g.translate(-len / 2, 0); g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = 1.4;
  ell(g, len / 2, 23, len / 2, 2.5); g.fillStyle = "rgba(0,0,0,.25)"; g.fill();
  if (kind === "maluch") { g.beginPath(); g.moveTo(2, 19); g.lineTo(2, 12); g.quadraticCurveTo(6, 3, 18, 3); g.quadraticCurveTo(32, 3, 38, 11); g.lineTo(41, 13); g.lineTo(41, 19); g.closePath(); g.fillStyle = lgr(g, 0, 3, 0, 20, ["#ff6a6a", "#d81e2e", "#a8141e"]); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(9, 11); g.quadraticCurveTo(12, 5.5, 19, 5.5); g.lineTo(19, 11); g.closePath(); g.moveTo(21, 5.5); g.quadraticCurveTo(30, 5.5, 33, 11); g.lineTo(21, 11); g.closePath(); g.fillStyle = "#bfe4ff"; g.fill(); g.lineWidth = 1; g.stroke();
    wheel(g, 10, 19.5, 3.6); wheel(g, 32, 19.5, 3.6); ell(g, 40, 14, 1.4, 1.2); g.fillStyle = "#fff6a0"; g.fill(); }
  else if (kind === "polonez") { g.beginPath(); g.moveTo(2, 19); g.lineTo(2, 11); g.lineTo(12, 10); g.lineTo(19, 3.5); g.lineTo(38, 3.5); g.lineTo(46, 10); g.lineTo(55, 11.5); g.lineTo(55, 19); g.closePath(); g.fillStyle = lgr(g, 0, 3, 0, 20, ["#fff4d8", "#e8d6a8", "#c8b078"]); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(14, 10); g.lineTo(20, 5.5); g.lineTo(28, 5.5); g.lineTo(28, 10); g.closePath(); g.moveTo(30, 5.5); g.lineTo(37, 5.5); g.lineTo(43, 10); g.lineTo(30, 10); g.closePath(); g.fillStyle = "#9ad0f0"; g.fill(); g.lineWidth = 1; g.stroke();
    g.fillStyle = "#2a1d2a"; g.fillRect(2, 14, 53, 1.5); wheel(g, 13, 19.5, 4); wheel(g, 44, 19.5, 4); g.fillStyle = "#fff6a0"; g.fillRect(52.5, 11.5, 2.5, 2.4); }
  else if (kind === "bus") { rr(g, 1, 1, len - 2, 19, 4); g.fillStyle = lgr(g, 0, 1, 0, 20, ["#ffe060", "#f0b818"]); g.fill(); g.stroke(); g.fillStyle = "#e0202e"; g.fillRect(2, 13, len - 4, 3);
    for (let i = 0; i < 6; i++) { rr(g, 8 + i * 16, 4, 12, 7, 1.5); g.fillStyle = "#9ad0f0"; g.fill(); g.lineWidth = .8; g.stroke(); } rr(g, len - 12, 4, 9, 11, 1.5); g.fillStyle = "#9ad0f0"; g.fill(); g.stroke();
    g.fillStyle = "#2a1d2a"; g.font = "900 6px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; if (dir < 0) { g.save(); g.translate(len / 2, 0); g.scale(-1, 1); g.fillText("MPK 175", 0, 17.5); g.restore(); } else g.fillText("MPK 175", len / 2, 17.5);
    wheel(g, 18, 20, 4); wheel(g, len - 22, 20, 4); }
  else if (kind === "traktor") { g.beginPath(); g.moveTo(4, 19); g.lineTo(4, 10); g.lineTo(30, 10); g.lineTo(30, 2); g.lineTo(44, 2); g.lineTo(46, 10); g.lineTo(52, 12); g.lineTo(52, 18); g.closePath(); g.fillStyle = lgr(g, 0, 2, 0, 19, ["#6ad86a", "#2a9a3a"]); g.fill(); g.stroke();
    rr(g, 32, 3.5, 10, 6, 1); g.fillStyle = "#bfe4ff"; g.fill(); g.lineWidth = 1; g.stroke(); rr(g, 10, 4, 2.5, 6, 1); g.fillStyle = "#555"; g.fill();
    if (frame % 20 < 10) { ell(g, 11, 0, 2.4, 2); g.fillStyle = "rgba(90,90,90,.5)"; g.fill(); }
    ell(g, 38, 17, 7.5, 7.5); g.fillStyle = "#222"; g.fill(); ell(g, 38, 17, 3.6, 3.6); g.fillStyle = "#e0c020"; g.fill(); wheel(g, 10, 20, 4); }
  g.restore();
}
function drawRiverObj(g, kind, o, y) {
  const x = o.x, len = o.len; g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = 1.2;
  if (kind === "log") { rr(g, x, y + 5, len, 16, 8); g.fillStyle = lgr(g, 0, y + 5, 0, y + 21, ["#c8884a", "#8a5428", "#5a3418"]); g.fill(); g.stroke();
    g.strokeStyle = "rgba(60,30,10,.5)"; g.lineWidth = .8; for (let i = 12; i < len - 12; i += 14) { g.beginPath(); g.moveTo(x + i, y + 9); g.lineTo(x + i + 8, y + 9); g.stroke(); }
    ell(g, x + len - 7, y + 13, 5, 7.4); g.fillStyle = "#e8c890"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke(); ell(g, x + len - 7, y + 13, 2.4, 3.6); g.strokeStyle = "#a87a40"; g.stroke(); }
  else if (kind === "saus") { g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = 15; g.beginPath(); g.moveTo(x + 8, y + 13); g.lineTo(x + len - 8, y + 13); g.stroke(); g.strokeStyle = "#b8442a"; g.lineWidth = 12.5; g.stroke();
    g.strokeStyle = "rgba(255,190,160,.7)"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 10, y + 9.5); g.lineTo(x + len - 10, y + 9.5); g.stroke(); g.strokeStyle = "#f0e0c0"; g.lineWidth = 1.4; for (let i = 24; i < len - 10; i += 24) { g.beginPath(); g.moveTo(x + i, y + 7); g.lineTo(x + i - 2, y + 19); g.stroke(); } }
  else if (kind === "bobr") { const n = Math.round(len / 28);
    for (let i = 0; i < n; i++) { const bx = x + 14 + i * 28, by = y + 15 + o.sub * 10, a = 1 - o.sub * .85;
      if (o.sub > 0 && o.sub < 1 && frame % 6 < 3) { ell(g, bx + 6, y + 8, 1.6, 1.6); g.strokeStyle = "#fff"; g.lineWidth = .8; g.stroke(); }
      g.save(); g.globalAlpha = a; g.save(); g.beginPath(); g.rect(bx - 20, y - 10, 40, 23); g.clip(); g.translate(bx, by + 2); g.scale(1.25 * (LANES[o.lane] ? 1 : 1), 1.25); const e = { t: "b" }; if (o.dir > 0) g.scale(-1, 1); drawEnemy(g, e, frame); g.restore(); g.restore();
      ell(g, bx, y + 14, 12, 2.6); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1; g.stroke(); } }
}
// ---------- Zeichnen
let bgF = null;
function makeBgF() {
  const cc = mkC(W * D, 290 * D), g = cc.getContext("2d"); g.scale(D, D);
  // Ziel: Hecke + Läden
  g.fillStyle = lgr(g, 0, 0, 0, RH + TOP, ["#3a8a3a", "#2a6a2a"]); g.fillRect(0, 0, W, rowY(1));
  for (let x = 0; x < W; x += 14) { ell(g, x + 7, rowY(1) - 4, 9, 7); g.fillStyle = hash(x, 2) < .5 ? "#4aa850" : "#3e9a46"; g.fill(); }
  // Fluss
  g.fillStyle = lgr(g, 0, rowY(1), 0, rowY(5), ["#3a8ad8", "#2a6ab8", "#3a8ad8"]); g.fillRect(0, rowY(1), W, RH * 4);
  // Mittelstreifen (sicher) + Start
  for (const r of [5, 10]) { g.fillStyle = r === 5 ? "#a8d878" : "#d8d4cc"; g.fillRect(0, rowY(r), W, RH); if (r === 10) { g.strokeStyle = "rgba(120,110,100,.4)"; g.lineWidth = 1; for (let x = 0; x < W; x += 26) { g.strokeRect(x, rowY(r) + 1, 26, RH - 2); } }
    else { for (let x = 8; x < W; x += 60) { ell(g, x + hash(x, 5) * 30, rowY(5) + 6 + hash(5, x) * 14, 3, 2); g.fillStyle = ["#ffd23a", "#ff6a8a", "#fff"][x % 3]; g.fill(); } } }
  g.fillStyle = "#c8a070"; g.fillRect(0, rowY(5), W, 3); g.fillRect(0, rowY(6) - 3, W, 3);
  // Straße
  g.fillStyle = lgr(g, 0, rowY(6), 0, rowY(10), ["#4a4a56", "#3a3a46"]); g.fillRect(0, rowY(6), W, RH * 4);
  g.fillStyle = "rgba(255,255,255,.7)"; for (const r of [7, 8, 9]) for (let x = 0; x < W; x += 40) g.fillRect(x + 8, rowY(r) - 1, 22, 2);
  g.fillStyle = "#ffd23a"; g.fillRect(0, rowY(8) - 2.5, W, 1.5); g.fillRect(0, rowY(8) + 1, W, 1.5);
  g.fillStyle = "#e8e4dc"; g.fillRect(0, rowY(10), W, 3);
  return cc;
}
function drawShop(g, x, i) {
  const y = TOP - 2, filled = G && G.filled[i];
  rr(g, x - 30, y + 2, 60, 24, 3); g.fillStyle = lgr(g, 0, y, 0, y + 26, ["#ffffff", "#e8eef0"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
  rr(g, x - 30, y + 1, 60, 8, 2); g.fillStyle = "#2aa84a"; g.fill(); g.stroke(); txt("SKLEP 24h", x, y + 5.4, 6.5, "#fff", "center", null);
  rr(g, x - 9, y + 11, 18, 15, 2); g.fillStyle = filled ? "#ffd86a" : "#3a4a5a"; g.fill(); g.stroke();
  if (filled) { g.save(); g.translate(x, y + 25); g.scale(.62, .62); drawHubert(g, "shout", 0, 0, false); g.restore();
    rr(g, x + 5, y + 10, 4, 8, 1); g.fillStyle = "#e8a020"; g.fill(); g.strokeStyle = OL; g.lineWidth = .6; g.stroke(); rr(g, x + 5, y + 9, 4, 2, .8); g.fillStyle = "#fff"; g.fill(); }
}
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, stroke = OL, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function btnF2(k, icon, label) { const [x, y, w, h] = BTNF[k]; const on = Object.values(keysF).includes(k);
  if (!on) pill(x, y + 4, w, h, 18, "rgba(0,0,0,.35)", null); pill(x, y + (on ? 3 : 0), w, h, 18, lgr(c, 0, y, 0, y + h, on ? ["#fff3a0", "#ffc83a"] : k === "up" ? ["#ff8a96", "#e0202e"] : ["#ffffff", "#e0d8e8"]), OL, 2.5);
  txt(icon, x + w / 2, y + h / 2 + (label ? -8 : 1) + (on ? 3 : 0), label ? 22 : 28, k === "up" && !on ? "#fff" : OL, "center", null); if (label) txt(label, x + w / 2, y + h / 2 + 15 + (on ? 3 : 0), 14, k === "up" && !on ? "#fff" : OL, "center", null); }
function drawPlay() {
  const sx = shake ? (Math.random() - .5) * shake : 0; c.save(); c.translate(sx, 0); c.beginPath(); c.rect(0, 0, W, 290); c.clip();
  if (!bgF) bgF = makeBgF(); c.drawImage(bgF, 0, 0, W, 290);
  for (let x = 0; x < W; x += 30) { const yy = rowY(1) + 8 + ((x / 30) % 4) * RH + Math.sin(frame * .05 + x) * 2; c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + (frame * .3) % 30, yy); c.quadraticCurveTo(x + 6 + (frame * .3) % 30, yy - 2, x + 12 + (frame * .3) % 30, yy); c.stroke(); }
  SLOTS.forEach((sx2, i) => drawShop(c, sx2, i));
  for (const r in G.objs) { const O = G.objs[r]; for (const o of O.arr) { o.dir = O.L.dir; if (O.L.river) drawRiverObj(c, O.L.kind, o, rowY(+r)); else drawVehicle(c, O.L.kind, o.x, rowY(+r) + 1, o.len, O.L.dir); } }
  if (G.pier) drawPierog(c, G.pier.x, rowY(5) + 13 + Math.sin(frame * .1) * 1.5, 1.6, frame * .06);
  const h = G.h;
  if (h) { c.save(); c.translate(h.fx, h.fy + RH - 1);
    if (h.dead && h.how === "car") { c.scale(1.4, .3); } else if (h.dead && h.how === "water") { c.translate(0, Math.min(14, (70 - h.dead) * .5)); c.globalAlpha = Math.max(0, h.dead / 70); }
    if (h.face < 0) c.scale(-1, 1); c.scale(.95, .95); drawHubert(c, h.dead ? "hurt" : h.hop ? "jump" : "idle", frame * 2, 0, frame % 200 < 7); c.restore(); }
  for (const q of partsF) { c.globalAlpha = Math.min(1, q.life / 15); ell(c, q.x, q.y, 2, 2); c.fillStyle = q.col; c.fill(); c.globalAlpha = 1; }
  if (bubble && h) { const bx = h.fx, by = h.fy - 8; c.font = "900 12px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 14, x = Math.max(4, Math.min(W - tw - 4, bx - tw / 2)), yb = Math.max(22, by);
    pill(x, yb - 22, tw, 18, 9, "#fff", OL, 1.5); c.fillStyle = /kurw|BÓBR|pierdol/i.test(bubble.txt) ? "#e0202e" : OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, x + tw / 2, yb - 13); }
  if (bannerF) txt(bannerF.txt, 400, 150, 44, "#ffe45a");
  c.restore();
  // Leiste
  c.fillStyle = lgr(c, 0, 290, 0, H, ["#e0202e", "#a8141e"]); c.fillRect(0, 290, W, H - 290); c.fillStyle = "#fff"; c.fillRect(0, 290, W, 4);
  btnF2("left", "◀"); btnF2("right", "▶"); btnF2("down", "▼"); btnF2("up", "▲", "Naprzód");
  for (let i = 0; i < 3; i++) { heartPath(c, 248 + i * 26, 318, 2.2); c.fillStyle = i < G.lives ? lgr(c, 0, 306, 0, 326, ["#ff9ab6", "#e0202e"]) : "rgba(60,40,90,.6)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.stroke(); }
  txt("Punkty " + G.score, 330, 318, 16, "#fff", "left", "#7a0a14"); txt("Poziom " + G.lvl, 248, 350, 13, "#fff", "left", "#7a0a14");
  pill(340, 342, 200, 12, 6, "rgba(0,0,0,.35)", null); pill(342, 344, 196 * Math.max(0, G.time / 1800), 8, 4, G.time < 600 ? "#ffd23a" : "#9aff6a", null); txt("⏱", 334, 348, 12, "#fff", "right", null);
  pill(492, 298, 44, 34, 14, "rgba(255,255,255,.9)", OL, 2.5); txt("II", 514, 316, 17, OL, "center", null);
  if (paused) { c.fillStyle = "rgba(20,12,20,.72)"; c.fillRect(0, 0, W, H); txt("Pauza", 400, 80, 46); ["▶ Dalej", "↺ Od nowa", "⬅ Menu gry"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, "#fff"); txt(l, 400, 144 + i * 58, 20, OL, "center", null); }); }
}
function drawTitleF(over) {
  if (!bgF) bgF = makeBgF(); c.drawImage(bgF, 0, 0, W, 290); c.fillStyle = "#e0202e"; c.fillRect(0, 290, W, 80);
  c.fillStyle = "rgba(20,12,20,.45)"; c.fillRect(0, 0, W, H);
  txt(over ? "KONIEC GRY" : "HUBERT", 400, 62, over ? 52 : 60, "#fff", "center", "#a8141e"); txt(over ? "Punkty: " + G.score : "PRZEZ ULICĘ", 400, 116, 36, "#ffe45a", "center", "#a8141e");
  txt("Rekord: " + bestF, 400, 156, 20, "#fff");
  c.save(); c.translate(400, 300 - Math.abs(Math.sin(frame * .1)) * 16); c.scale(3.2, 3.2); drawHubert(c, over ? "hurt" : "jump", frame * 2, 0, false); c.restore();
  drawVehicle(c, "maluch", ((frame * 2.4) % 1000) - 100, 250, 42, 1); drawVehicle(c, "traktor", 900 - ((frame * 1.2) % 1000), 228, 54, -1);
  if (frame % 70 < 50) txt(over ? "Dotknij: jeszcze raz" : "Dotknij, aby grać  •  idź do sklepu po piwko!", 400, 344, 18, "#fff");
  pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menu", 67, 29, 17, OL, "center", null);
}
function renderF() { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); if (mode === "title") drawTitleF(false); else if (mode === "over") drawTitleF(true); else drawPlay(); }
let lastF = performance.now(), accF = 0;
function loopF(now) { accF += Math.min(100, now - lastF); lastF = now; while (accF >= 1000 / 60) { updateF(); accF -= 1000 / 60; } musicTick(); renderF(); requestAnimationFrame(loopF); }
requestAnimationFrame(loopF);
window.__f = { get G() { return G; }, get mode() { return mode; }, move, newGame };
