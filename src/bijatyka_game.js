// ================= Hubert kontra Tini (Street Fighter) =================
const SAVEF = "hubert-fighter";
let bestF = 1; try { bestF = +localStorage.getItem(SAVEF) || 1; } catch (e) { }
let frame = 0, mode = "title", paused = false, shake = 0, hitStop = 0, slow = 0;
const FLOOR = 282, PI = Math.PI;
const SAYF = {
  pierog: ["Pierogi!", "Masz pieroga!", "Jedz!"], upper: ["Polska!", "Do góry!"], hit: ["Kurwa!", "Auć!", "Ja pierdolę!"],
  pups: ["Pupsko bomba!", "Przepraszam!"], win: ["Polska gurom!", "Hubert wygrywa!", "I po krzyku!"], lose: ["Ja pierdolę!", "Kurwa mać!"],
  ann: ["Runda pierwsza!", "Runda druga!", "Runda trzecia!", "Walcz!", "Nokaut!", "Koniec czasu!"],
};
// ---------- Kämpfer
function mkF(who, x, face) {
  return { who, x, y: FLOOR, vy: 0, face, hp: 100, st: "idle", t: 0, atk: null, stun: 0, meter: 0, ground: true, walk: 0, crouch: false, block: false, mouth: 0, ko: 0, combo: 0, cool: 0 };
}
const MOVES = {
  P: { dur: 18, a: 5, b: 9, dmg: 6, reach: 70, h: "mid", kb: 3, st: 14, snd: 1 },
  K: { dur: 27, a: 9, b: 14, dmg: 9, reach: 88, h: "mid", kb: 5, st: 17, snd: 2 },
  LK: { dur: 24, a: 8, b: 13, dmg: 7, reach: 86, h: "low", kb: 3, st: 15, snd: 2 },
  LP: { dur: 16, a: 5, b: 8, dmg: 5, reach: 66, h: "low", kb: 2, st: 12, snd: 1 },
  AK: { dur: 40, a: 4, b: 36, dmg: 10, reach: 74, h: "high", kb: 5, st: 18, snd: 2 },
  UP: { dur: 40, a: 4, b: 20, dmg: 14, reach: 64, h: "mid", kb: 6, st: 26, snd: 3, launch: true },
  FB: { dur: 30, a: 12, b: 12, proj: "pierog", snd: 0 },
  SPIN: { dur: 46, a: 8, b: 34, dmg: 12, reach: 80, h: "mid", kb: 6, st: 20, snd: 3, move: 3.2 },
  ROAR: { dur: 36, a: 14, b: 14, proj: "krzyk", snd: 0 },
  SUPH: { dur: 60, a: 18, b: 40, dmg: 24, reach: 150, h: "mid", kb: 9, st: 34, snd: 3, gas: true },
  SUPT: { dur: 60, a: 18, b: 18, proj: "mega", snd: 0 },
};
let G = null, P1 = null, P2 = null, projs = [], fx = [], ann = null;
function newMatch(lvl) { G = { lvl, round: 1, wins: [0, 0], timer: 60 * 60 }; startRound(); playSong("kanal"); }
function startRound() {
  P1 = mkF("h", 250, 1); P2 = mkF("t", 550, -1); projs = []; fx = [];
  G.phase = "intro"; G.phaseT = 0; G.timer = 60 * 60; G.ai = { t: 30, plan: null };
  playClip(SAYF.ann[Math.min(2, G.round - 1)], "h"); ann = { txt: "Runda " + G.round, t: 70 };
}
// ---------- Eingabe: linke Hälfte = Finger-Steuerung, rechts 3 Tasten
const BT = { P: [520, 330, 36, "👊", "Cios"], K: [612, 330, 36, "🦶", "Kopniak"], S: [710, 326, 42, "💥", "Specjal"] };
const PAUSEB = [380, 306, 40, 44];
let stick = null; const inp = { x: 0, up: false, down: false }, btnHeld = {};
let upArmed = true;
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
function btnAt(x, y) { for (const k in BT) { const [bx, by, r] = BT[k]; if (Math.hypot(x - bx, y - by) < r + 12) return k; } return null; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e);
  if (mode !== "play" || paused) { tapF(x, y); return; }
  if (x > PAUSEB[0] - 6 && x < PAUSEB[0] + PAUSEB[2] + 6 && y > PAUSEB[1] - 6) { paused = true; return; }
  const b = btnAt(x, y); if (b) { btnHeld[e.pointerId] = b; press(b); return; }
  if (x < 400) { stick = { id: e.pointerId, x0: x, y0: y, x, y }; upArmed = true; } });
cv.addEventListener("pointermove", e => { if (!stick || stick.id !== e.pointerId) return; const [x, y] = stageXY(e); stick.x = x; stick.y = y;
  // Startpunkt wandert mit, damit Richtungswechsel schnell gehen
  const dx = x - stick.x0; if (Math.abs(dx) > 60) stick.x0 = x - Math.sign(dx) * 60; const dy = y - stick.y0; if (dy > 60) stick.y0 = y - 60; if (dy < -60) stick.y0 = y + 60; readStick(); });
const upF = e => { if (stick && stick.id === e.pointerId) { stick = null; inp.x = 0; inp.up = false; inp.down = false; } delete btnHeld[e.pointerId]; };
cv.addEventListener("pointerup", upF); cv.addEventListener("pointercancel", upF);
function readStick() { if (!stick) return; const dx = stick.x - stick.x0, dy = stick.y - stick.y0;
  inp.x = dx > 16 ? 1 : dx < -16 ? -1 : 0; inp.down = dy > 22; const up = dy < -26; if (up && upArmed) { inp.up = true; upArmed = false; } if (dy > -12) upArmed = true; }
const keys = {};
addEventListener("keydown", e => { ac(); if (mode !== "play") { if (e.key === "Enter" || e.key === " ") tapF(400, 200); return; }
  if (keys[e.key]) return; keys[e.key] = 1; if (e.key === "ArrowUp" || e.key === "w") inp.up = true;
  if (e.key === "a" || e.key === "j") press("P"); if (e.key === "s" || e.key === "k") press("K"); if (e.key === "d" || e.key === "l") press("S"); if (e.key === "Escape") window.pjBack(); kbDir(); });
addEventListener("keyup", e => { delete keys[e.key]; kbDir(); });
function kbDir() { if (stick) return; inp.x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); inp.down = !!keys.ArrowDown; }
function tapF(x, y) {
  if (mode === "title" || mode === "over") { if (x < 130 && y < 60) { location.href = "index.html"; return; }
    if (mode === "over" && G && G.wins[0] >= 2) newMatch(G.lvl + 1); else newMatch(G && mode === "over" ? G.lvl : 1); mode = "play"; return; }
  if (paused) { if (x > 290 && x < 510 && y > 120 && y < 166) paused = false; else if (x > 290 && x < 510 && y > 178 && y < 224) { paused = false; newMatch(G.lvl); } else if (x > 290 && x < 510 && y > 236 && y < 282) { paused = false; mode = "title"; song = null; } }
}
window.pjBack = () => { if (mode === "play") { paused = !paused; return true; } location.href = "index.html"; return true; };
window.pjPause = () => { if (mode === "play") paused = true; };
// ---------- Angriffe
function canAct(F) { return !F.atk && F.stun <= 0 && !F.ko && G.phase === "fight"; }
function press(b) { if (!P1 || !canAct(P1)) return; const F = P1;
  if (b === "P") startAtk(F, F.ground ? (F.crouch ? "LP" : "P") : "AK");
  else if (b === "K") startAtk(F, F.ground ? (F.crouch ? "LK" : "K") : "AK");
  else if (b === "S") { if (F.meter >= 100 && F.ground) { F.meter = 0; startAtk(F, "SUPH"); say(pick(SAYF.pups), 3); }
    else if (F.crouch && F.ground) { startAtk(F, "UP"); say(pick(SAYF.upper), 2); }
    else if (F.ground && F.cool <= 0) { startAtk(F, "FB"); say(pick(SAYF.pierog), 2); } }
}
function startAtk(F, name) { const m = MOVES[name]; F.atk = { name, m, t: 0, hit: false }; F.mouth = 20;
  if (name === "AK" && F.who === "h") { F.vy = Math.min(F.vy, 2); sFart(); fx.push({ k: "gas", x: F.x - F.face * 14, y: F.y - 40, t: 0, life: 40 }); }
  if (name === "UP") { F.vy = -9; F.ground = false; }
  if (m.snd) noise(.08, .05, 2200 + m.snd * 400);
  if (name === "SUPH") { shake = 6; }
}
function hitbox(F) { const a = F.atk; if (!a || a.t < a.m.a || a.t > a.m.b || !a.m.reach) return null;
  const y0 = a.m.h === "low" ? F.y - 30 : a.m.h === "high" ? F.y - 120 : F.y - 105, y1 = a.m.h === "low" ? F.y : F.y - 40;
  return { x0: Math.min(F.x, F.x + F.face * a.m.reach), x1: Math.max(F.x, F.x + F.face * a.m.reach), y0: a.name === "AK" ? F.y - 70 : y0, y1: a.name === "AK" ? F.y + 4 : y1 }; }
function hurtTest(D, hb) { const top = D.y - (D.crouch && D.ground ? 78 : 122); return hb.x1 > D.x - 24 && hb.x0 < D.x + 24 && hb.y1 > top && hb.y0 < D.y; }
function isBlocking(D, low) { if (D.atk || D.stun > 0 || !D.ground || D.ko) return false; if (!D.block) return false; return low ? D.crouch : true; }
function damage(A, D, dmg, kb, st, low, launch, px) {
  if (isBlocking(D, low)) { D.hp = Math.max(1, D.hp - Math.ceil(dmg * .12)); D.x -= D.face * kb * 1.4; D.stun = 8; D.st = "block"; tone(1400, 900, .06, .06, "square");
    fx.push({ k: "blk", x: px != null ? px : D.x + D.face * 18, y: D.y - 70, t: 0, life: 14 }); D.meter = Math.min(100, D.meter + 4); return false; }
  D.hp = Math.max(0, D.hp - dmg); D.stun = st; D.atk = null; D.st = "hit"; D.vx = -D.face * kb; A.meter = Math.min(100, A.meter + dmg * 1.6); D.meter = Math.min(100, D.meter + dmg);
  A.combo = (A.comboT > 0 ? A.combo + 1 : 1); A.comboT = 50; hitStop = dmg > 12 ? 9 : 5; shake = Math.max(shake, dmg > 12 ? 9 : 4);
  if (launch || D.hp <= 0) { D.vy = -7; D.ground = false; }
  fx.push({ k: "hit", x: px != null ? px : D.x + D.face * 16, y: D.y - (low ? 22 : 80), t: 0, life: 16, big: dmg > 10 });
  noise(.12, .14, 900 + Math.random() * 300); tone(180, 60, .14, .1, "square");
  if (D.who === "h" && Math.random() < .5) say(pick(SAYF.hit), 2); else if (D.who === "t" && Math.random() < .4) say(pick(["Auć!", "Ty łobuzie!", "Hubert, przestań!"]), 2, "s");
  if (D.hp <= 0) KO(A, D);
  return true;
}
function KO(A, D) { D.ko = 1; G.phase = "ko"; G.phaseT = 0; slow = 60; playClip("Nokaut!", "h"); ann = { txt: "K.O.!", t: 140 }; G.wins[A === P1 ? 0 : 1]++; song = null;
  setTimeout(() => { if (A === P1) say(pick(SAYF.win), 3); else say(pick(["I co, Hubert?!", "Do roboty, Hubert!", "Ha! Słabeusz!"]), 3, "s"); }, 1400); }
function fireProj(F, kind) { const y = F.y - (kind === "pierog" ? 78 : 84);
  projs.push({ kind, x: F.x + F.face * 46, y, vx: F.face * (kind === "pierog" ? 5.2 : kind === "mega" ? 4.4 : 4.6), own: F, dmg: kind === "mega" ? 22 : 10, t: 0 });
  F.cool = 80; if (kind !== "pierog") tone(220, 160, .5, .07, "sawtooth"); else tone(500, 900, .15, .06, "triangle"); }
// ---------- KI für Tini
function aiThink() { const T = P2, H = P1, ai = G.ai, lvl = G.lvl; if (!canAct(T)) { T.block = false; return; }
  const d = Math.abs(H.x - T.x), react = Math.max(6, 22 - lvl * 3);
  // Blocken, wenn Hubert gerade angreift
  const threat = (H.atk && H.atk.m.reach && Math.abs(H.x - T.x) < H.atk.m.reach + 40) || projs.some(p => p.own === H && Math.abs(p.x - T.x) < 140 && Math.sign(T.x - p.x) === Math.sign(p.vx));
  if (threat && Math.random() < .25 + lvl * .1) { T.block = true; T.crouch = !!(H.atk && H.atk.m.h === "low"); ai.t = 14; ai.plan = "block"; return; }
  if (--ai.t > 0) return; T.block = false; T.crouch = false; ai.t = react + (Math.random() * 18 | 0);
  if (T.meter >= 100 && d > 150 && Math.random() < .5) { T.meter = 0; startAtk(T, "SUPT"); say("HUBERT!!!", 3, "s"); return; }
  const r = Math.random();
  if (d > 260) { if (r < .35 && T.cool <= 0) { startAtk(T, "ROAR"); say(pick(["Hubert! Do roboty!", "HUBERT!", "Gdzie są picki?!", "Słyszysz mnie?!"]), 2, "s"); } else ai.plan = "fwd"; }
  else if (d > 110) { if (r < .2 && T.cool <= 0) { startAtk(T, "ROAR"); say(pick(["HUBERT!", "Ty leniu!", "Ciszej mi tu!"]), 2, "s"); } else if (r < .35 + lvl * .03) startAtk(T, "SPIN"); else if (r < .45) { T.vy = -9.5; T.ground = false; T.vx = T.face * 3; } else ai.plan = "fwd"; }
  else { if (r < .32) startAtk(T, "P"); else if (r < .55) startAtk(T, "K"); else if (r < .65) { T.crouch = true; startAtk(T, "LK"); } else if (r < .78) { ai.plan = "back"; ai.t = 20; } else { T.block = true; ai.plan = "block"; } }
}
// ---------- Update
function physics(F, O) {
  if (F.ko) { if (!F.ground) { F.vy += .5; F.y += F.vy; F.x += F.vx || 0; if (F.y >= FLOOR) { F.y = FLOOR; F.ground = true; F.vy = 0; noise(.2, .12, 400); shake = 6; } } F.ko++; return; }
  F.t++; if (F.cool > 0) F.cool--; if (F.mouth > 0) F.mouth--; if (F.comboT > 0) F.comboT--;
  if (F.stun > 0) { F.stun--; F.x += F.vx || 0; F.vx = (F.vx || 0) * .82; if (F.stun === 0) F.st = "idle"; }
  const a = F.atk;
  if (a) { a.t++;
    if (a.m.move && a.t > a.m.a && a.t < a.m.b) F.x += F.face * a.m.move;
    if (a.m.proj && a.t === a.m.a) fireProj(F, a.m.proj);
    if (a.name === "AK" && !F.ground) { F.vy += .25; F.x += F.face * 4.2; }
    if (a.name === "SUPH" && a.t === a.m.a) { sFart(); for (let i = 0; i < 14; i++) fx.push({ k: "gas", x: F.x + F.face * (20 + i * 10), y: F.y - 30 - Math.random() * 70, t: -i, life: 60 }); }
    const hb = hitbox(F); if (hb && !a.hit && !O.ko && hurtTest(O, hb)) { a.hit = true; damage(F, O, a.m.dmg + (F.who === "t" ? 1 : 0), a.m.kb, a.m.st, a.m.h === "low", a.m.launch); }
    if (a.t >= a.m.dur || (a.name === "AK" && F.ground && a.t > 3)) F.atk = null; }
  // Laufen
  let mv = 0; if (F === P1) { if (canAct(F) || (F.atk && !F.ground)) { mv = F.ground && !F.atk ? inp.x : 0; F.crouch = F.ground && inp.down && !F.atk; if (inp.up && F.ground && !F.atk && !F.crouch) { F.vy = -10; F.ground = false; F.vx = inp.x * 3.4; } }
    inp.up = false; F.block = F.ground && inp.x === -F.face && !F.atk; if (F.block) mv = mv * .7; }
  else if (canAct(F)) { const pl = G.ai.plan; if (F.ground && !F.crouch && !F.block) mv = pl === "fwd" ? F.face : pl === "back" ? -F.face : 0; }
  if (F.ground && !F.atk && F.stun <= 0) { F.x += mv * (F === P1 ? 2.8 : 2.3 + G.lvl * .1) * (F.crouch ? 0 : 1); F.walk += mv ? .15 : 0; F.st = F.crouch ? "crouch" : mv ? "walk" : "idle"; }
  if (!F.ground) { F.vy += .5; F.y += F.vy; F.x += F.vx || 0; if (F.y >= FLOOR) { F.y = FLOOR; F.vy = 0; F.ground = true; F.vx = 0; if (F.atk && F.atk.name === "UP") F.atk = null; } }
  if (F.ground && !F.atk && F.stun <= 0 && !O.ko) F.face = O.x > F.x ? 1 : -1;
  F.x = Math.max(36, Math.min(764, F.x));
}
function pushApart() { const d = P2.x - P1.x, min = 62; if (Math.abs(d) < min && Math.abs(P1.y - P2.y) < 90) { const push = (min - Math.abs(d)) / 2 * (Math.sign(d) || 1); P1.x -= push; P2.x += push; } P1.x = Math.max(36, Math.min(764, P1.x)); P2.x = Math.max(36, Math.min(764, P2.x)); }
function updProjs() {
  for (const p of projs) { p.x += p.vx; p.t++; const O = p.own === P1 ? P2 : P1;
    if (!p.dead && !O.ko && Math.abs(p.x - O.x) < (p.kind === "mega" ? 46 : 30) && p.y > O.y - (O.crouch && O.ground ? 74 : 124) && p.y < O.y) { p.dead = true; damage(p.own, O, p.dmg, 4, 20, false, p.kind === "mega", p.x); }
    if (p.x < -40 || p.x > 840) p.dead = true; }
  for (const a of projs) for (const b of projs) if (a !== b && a.own !== b.own && !a.dead && !b.dead && Math.abs(a.x - b.x) < 26) { a.dead = b.dead = a.kind !== "mega" || b.kind === "mega"; if (b.kind !== "mega") b.dead = true; fx.push({ k: "hit", x: (a.x + b.x) / 2, y: a.y, t: 0, life: 14 }); noise(.1, .1, 1200); }
  projs = projs.filter(p => !p.dead);
}
function updateF() {
  frame++; if (bubble) { bubble.t--; if (bubble.t <= 0) bubble = null; }
  for (const f of fx) f.t++; fx = fx.filter(f => f.t < f.life);
  if (ann) { ann.t--; if (ann.t <= 0) ann = null; }
  if (mode !== "play" || paused) return;
  if (shake > 0) shake--;
  if (hitStop > 0) { hitStop--; return; }
  if (slow > 0) { slow--; if (slow % 3) return; }
  G.phaseT++;
  if (G.phase === "intro") { if (G.phaseT === 75) { ann = { txt: "WALCZ!", t: 50 }; playClip("Walcz!", "h"); } if (G.phaseT > 100) { G.phase = "fight"; if (G.round === 1) say(pick(["HUBERT! Do roboty!", "Hubert! Słuchasz mnie?!", "Znowu ty, Hubert?!"]), 3, "s"); } }
  if (G.phase === "fight") { if (--G.timer <= 0) { G.phase = "ko"; G.phaseT = 0; playClip("Koniec czasu!", "h"); ann = { txt: "Koniec czasu!", t: 140 }; if (P1.hp >= P2.hp) G.wins[0]++; else G.wins[1]++; (P1.hp >= P2.hp ? P2 : P1).ko = 1; song = null; }
    aiThink(); if (G.phase === "fight" && frame % 600 === 300 && !P2.atk) say(pick(["HUBERT!", "Hubert, do roboty!", "Gdzie są picki?!", "Ty leniu!", "Hubert! Słuchasz mnie?!"]), 1, "s"); }
  physics(P1, P2); physics(P2, P1); if (!P1.ko && !P2.ko) pushApart(); updProjs();
  if (G.phase === "ko" && G.phaseT > 190) {
    if (G.wins[0] >= 2 || G.wins[1] >= 2) { mode = "over"; if (G.wins[0] >= 2 && G.lvl + 1 > bestF) { bestF = G.lvl + 1; try { localStorage.setItem(SAVEF, bestF); } catch (e) { } } if (G.wins[1] >= 2) say(pick(SAYF.lose), 3); }
    else { G.round++; startRound(); playSong("kanal"); } }
}
// ---------- Zeichnen: Figuren mit Gelenken
const lerp = (a, b, k) => a + (b - a) * k;
function limb(g, x, y, a1, a2, l1, l2, w, c1, c2) { const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = w + 3; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = c1; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke(); g.strokeStyle = c2 || c1; g.beginPath(); g.moveTo(kx, ky); g.lineTo(ex, ey); g.stroke(); return [ex, ey]; }
const GUARD = { aF: [.7, 2.5], aB: [.35, 2.7], lF: [.3, .05], lB: [-.3, -.1], lean: 0 };
function poseOf(F) {
  const p = JSON.parse(JSON.stringify(GUARD)); const bob = Math.sin(frame * .12 + (F.who === "t" ? 1 : 0)) * 1.5; p.bob = bob;
  if (F.ko) { p.aF = [-.6, -.2]; p.aB = [-.9, -.4]; p.lF = [.4, .3]; p.lB = [.1, .2]; p.lean = -.2; return p; }
  if (mode === "over" && !F.ko) { p.aF = [2.9, 3.1]; p.aB = [.2, .4]; return p; }
  if (F.st === "walk") { const s = Math.sin(F.walk * 2.2); p.lF = [.3 + s * .45, .1 + s * .2]; p.lB = [-.3 - s * .45, -.15 - s * .1]; }
  if (F.crouch && F.ground) { p.lF = [1.25, -.15]; p.lB = [.5, -.75]; p.crouch = 1; }
  if (!F.ground) { p.lF = [1.1, -.4]; p.lB = [.4, -.9]; p.aF = [1.2, 2.6]; }
  if (F.block) { p.aF = [.9, 2.9]; p.aB = [.75, 2.95]; p.lean = -.12; }
  if (F.stun > 0 && F.st === "hit") { p.lean = -.45; p.aF = [-.5, .4]; p.aB = [-.9, -.2]; }
  const a = F.atk; if (a) { const t = a.t / a.m.dur, ext = t < .3 ? t / .3 : t < .6 ? 1 : 1 - (t - .6) / .4, e = Math.max(0, Math.min(1, ext)), n = a.name;
    if (n === "P" || n === "LP") { p.aF = [lerp(.7, 1.62, e), lerp(2.5, 1.6, e)]; p.lean = .15 * e; }
    else if (n === "K") { p.lF = [lerp(.3, 1.62, e), lerp(.05, 1.5, e)]; p.lB = [-.15, -.1]; p.lean = -.3 * e; }
    else if (n === "LK") { p.lF = [lerp(1.25, 1.55, e), lerp(-.15, 1.62, e)]; }
    else if (n === "AK") { p.lF = [1.0, 1.0]; p.lB = [.2, -.8]; p.lean = -.25; }
    else if (n === "UP") { p.aF = [lerp(.7, 3.0, e), lerp(2.5, 3.1, e)]; p.lF = [.6, .2]; }
    else if (n === "FB" || n === "ROAR" || n === "SUPT") { p.aF = [lerp(.7, 1.57, e), lerp(2.5, 1.57, e)]; p.aB = [lerp(.35, 1.45, e), lerp(2.7, 1.5, e)]; p.lean = .12 * e; }
    else if (n === "SPIN") { const sp = a.t * .5; p.lF = [1.5, 1.55]; p.lB = [-.1, -.1]; p.aF = [1.6 + Math.sin(sp) * .4, 1.6]; p.spin = sp; }
    else if (n === "SUPH") { p.lean = .35 * e; p.aF = [.2, -.6]; p.aB = [-.2, -.8]; p.crouch = .5 * e; } }
  return p;
}
function drawFighter(g, F) {
  const p = poseOf(F), isH = F.who === "h";
  const L1 = 25, L2 = 25, T = isH ? 40 : 38, A1 = 20, A2 = 19;
  g.save(); g.translate(F.x, F.y);
  // Schatten
  g.fillStyle = "rgba(0,0,0,.25)"; ell(g, 0, 2, 34 * (1 - (FLOOR - F.y) / 300), 6); g.fill();
  if (F.ko) { const k = Math.min(1, F.ko / 25); g.translate(0, -8 * k); g.rotate(-F.face * PI / 2 * k); }
  if (p.spin) g.scale(Math.cos(p.spin) >= 0 ? 1 : -1, 1);
  g.scale(F.face, 1);
  // Hüfthöhe aus dem vorderen Bein
  const hipH = Math.max(Math.cos(p.lF[0]) * L1 + Math.cos(p.lF[1]) * L2, Math.cos(p.lB[0]) * L1 + Math.cos(p.lB[1]) * L2, 26);
  const hx = 0, hy = -hipH + (F.ground ? p.bob * .3 : 0);
  const sx = hx + Math.sin(p.lean) * T, sy = hy - Math.cos(p.lean) * T; // Schulter
  const skin = isH ? "#f6c09c" : "#f6cfae", pants = isH ? "#2a3a6a" : "#3a2a4a", pants2 = isH ? "#1e2a50" : "#2a1e38";
  const top = isH ? "#ffffff" : "#c8326a";
  // hinterer Arm + hinteres Bein
  limb(g, sx - 3, sy + 3, p.aB[0], p.aB[1], A1, A2, isH ? 8 : 9, isH ? "#e8e8ee" : "#a8285a", skin); const hb = handPos(sx - 3, sy + 3, p.aB, A1, A2); fist(g, hb[0], hb[1], skin);
  const fb = limb(g, hx - 3, hy, p.lB[0], p.lB[1], L1, L2, isH ? 12 : 13, pants2); shoe(g, fb[0], fb[1], p.lB[1], isH);
  // Körper
  g.save(); g.translate(hx, hy); g.rotate(p.lean);
  const bw = isH ? 17 : 20;
  g.beginPath(); g.moveTo(-bw + 2, 0); g.quadraticCurveTo(-bw - 1, -T * .55, -bw + 3, -T - 2); g.lineTo(bw - 3, -T - 2); g.quadraticCurveTo(bw + (isH ? 3 : 6), -T * .45, bw - 1, 0); g.closePath();
  g.fillStyle = isH ? lgr(g, 0, -T, 0, 0, ["#ffffff", "#e6e6ee"]) : lgr(g, 0, -T, 0, 0, ["#e04a82", "#a8285a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  if (isH) { g.fillStyle = "#e0202e"; g.fillRect(-bw + 3, -T * .42, bw * 2 - 6, 4); g.font = "900 7.5px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); if ((F.face < 0) !== !!(p.spin && Math.cos(p.spin) < 0)) g.scale(-1, 1); g.fillText("POLSKA", -2, -T * .64); g.restore(); }
  else { g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -T + 2); g.lineTo(0, -T + 9); g.lineTo(6, -T + 2); g.stroke(); }
  rr(g, -bw + 1, -4, bw * 2 - 2, 7, 3); g.fillStyle = isH ? "#2a2a30" : "#5a3a1e"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke();
  g.restore();
  // vorderes Bein
  const ff = limb(g, hx + 3, hy, p.lF[0], p.lF[1], L1, L2, isH ? 12 : 13, pants); shoe(g, ff[0], ff[1], p.lF[1], isH);
  // Kopf
  const nx = sx + Math.sin(p.lean) * 4, ny = sy - 3;
  if (isH) headH(g, nx, ny, p.lean, F); else headT(g, nx, ny, p.lean, F);
  // vorderer Arm
  limb(g, sx + 3, sy + 3, p.aF[0], p.aF[1], A1, A2, isH ? 8 : 9, isH ? "#ffffff" : "#c8326a", skin); const hf = handPos(sx + 3, sy + 3, p.aF, A1, A2); fist(g, hf[0], hf[1], skin);
  g.restore();
}
function handPos(x, y, a, l1, l2) { return [x + Math.sin(a[0]) * l1 + Math.sin(a[1]) * l2, y + Math.cos(a[0]) * l1 + Math.cos(a[1]) * l2]; }
function fist(g, x, y, col) { ell(g, x, y, 5.6, 5.4); g.fillStyle = col; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke(); }
function shoe(g, x, y, a, isH) { g.save(); g.translate(x, y); g.rotate(a > 1 ? -(a - .2) : 0); ell(g, 4, -1, 9, 4.6); g.fillStyle = isH ? "#ffffff" : "#2a2a30"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke(); if (isH) { g.fillStyle = "#e0202e"; g.fillRect(-1, -2, 8, 2.2); } g.restore(); }
function headH(g, x, y, lean, F) { g.save(); g.translate(x, y); g.rotate(lean * .5);
  rr(g, -4, -4, 8, 8, 3); g.fillStyle = "#e8a880"; g.fill();
  ell(g, 2, -17, 15, 16.5); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffe2cc", "#f6c09c", "#d98f68"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  ell(g, -5, -26, 5, 2.4, -.4); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
  ell(g, -11, -16, 3.4, 4.6); g.fillStyle = "#f0b08a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke();
  // Brille
  for (const ex of [4.5, 13.2]) { ell(g, ex, -18.5, 1.6, 2); g.fillStyle = F.ko ? "transparent" : "#2a1d2a"; if (!F.ko) g.fill(); else { g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex - 1.6, -20); g.lineTo(ex + 1.6, -17); g.moveTo(ex + 1.6, -20); g.lineTo(ex - 1.6, -17); g.stroke(); } }
  g.strokeStyle = "#111"; g.lineWidth = 2.2; for (const ex of [4.5, 13.2]) { rr(g, ex - 4, -22, 8, 7, 2); g.stroke(); } g.beginPath(); g.moveTo(8.5, -19.5); g.lineTo(9.2, -19.5); g.moveTo(.5, -19.5); g.lineTo(-9, -18); g.stroke();
  ell(g, 15.5, -13.5, 2.6, 2.2); g.fillStyle = "#e89a74"; g.fill();
  const open = F.mouth > 0 || F.st === "hit" || F.ko; if (open) { ell(g, 9.5, -7.5, 3.6, 2.8); g.fillStyle = "#6a1020"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke(); } else { g.strokeStyle = OL; g.lineWidth = 1.6; g.beginPath(); g.moveTo(6, -8); g.quadraticCurveTo(10, -6, 13.5, -8.5); g.stroke(); }
  g.fillStyle = "rgba(90,70,60,.25)"; ell(g, 9, -6, 7, 3.4); g.fill();
  g.restore(); }
function headT(g, x, y, lean, F) { g.save(); g.translate(x, y); g.rotate(lean * .5);
  const hair = lgr(g, 0, -36, 0, -4, ["#fff2a8", "#f2d060", "#c8a030"]);
  // Zopf hinten (schwingt)
  const sw = Math.sin(frame * .15) * 2 + (F.ground ? 0 : -4) - (F.atk ? 5 : 0);
  for (let i = 0; i < 6; i++) { const bx = -14 - i * 2.4 + sw * i * .15, by = -16 + i * 6; ell(g, bx, by, 5 - i * .35, 4.2); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = "rgba(160,120,30,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(bx - 3, by - 1); g.lineTo(bx + 2, by + 2); g.stroke(); }
  ell(g, -27 + sw * .9, 20, 3, 2.4); g.fillStyle = "#e0202e"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
  rr(g, -4, -4, 8, 8, 3); g.fillStyle = "#eab898"; g.fill();
  ell(g, 2, -17, 15.5, 16.5); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffeee2", "#f6cfae", "#e0a888"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  // Haare oben, nach hinten gekämmt
  g.beginPath(); g.moveTo(-13, -8); g.quadraticCurveTo(-17, -30, 0, -34); g.quadraticCurveTo(15, -35, 17, -22); g.quadraticCurveTo(10, -27, 2, -26); g.quadraticCurveTo(-4, -22, -6, -12); g.closePath(); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, -30); g.quadraticCurveTo(3, -33, 10, -29); g.stroke();
  // Augen + Brauen (böse)
  for (const ex of [5, 12.5]) { if (F.ko) { g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ex - 2, -20); g.lineTo(ex + 2, -16); g.moveTo(ex + 2, -20); g.lineTo(ex - 2, -16); g.stroke(); } else { ell(g, ex, -18, 2, 2.4); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .6, -18, 1.2, 1.6); g.fillStyle = "#2a5a9a"; g.fill(); } }
  g.strokeStyle = "#a07818"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, -24.5); g.lineTo(8, -22); g.moveTo(10, -22); g.lineTo(15.5, -24.5); g.stroke();
  ell(g, 14.5, -11, 3, 2); g.fillStyle = "rgba(255,110,130,.45)"; g.fill(); ell(g, 2, -11, 3, 2); g.fill();
  ell(g, -9, -14, 1.6, 1.6); g.fillStyle = "#ffcf3a"; g.fill();
  const shout = F.mouth > 0 || (bubble && bubble.who === "s" && bubble.t > 40) || F.st === "hit";
  if (shout) { ell(g, 10, -6.5, 4.4, 4); g.fillStyle = "#7a1020"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke(); ell(g, 10, -4.4, 2.4, 1.2); g.fillStyle = "#e05a6a"; g.fill(); }
  else { g.strokeStyle = OL; g.lineWidth = 1.6; g.beginPath(); g.moveTo(6.5, -6.5); g.quadraticCurveTo(10, -8, 13.5, -6.5); g.stroke(); }
  g.restore(); }
// ---------- Bühne
let bgF = null;
function makeBgF() { const cc = mkC(W * D, 290 * D), g = cc.getContext("2d"); g.scale(D, D);
  g.fillStyle = lgr(g, 0, 0, 0, 290, ["#ff9a5a", "#ffcf8a", "#ffe8c0"]); g.fillRect(0, 0, W, 290);
  // Lagerhalle im Hintergrund
  for (let i = 0; i < 8; i++) { const x = i * 110 - 20; rr(g, x, 100, 96, 190, 4); g.fillStyle = i % 2 ? "#6a7a9a" : "#5a6a8a"; g.fill(); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; g.stroke();
    for (let s = 0; s < 4; s++) { g.fillStyle = "#3a4a6a"; g.fillRect(x + 4, 138 + s * 38, 88, 5); for (let b = 0; b < 3; b++) { rr(g, x + 8 + b * 28, 114 + s * 38, 22, 22, 2); g.fillStyle = ["#d8a868", "#c89858", "#e8b878"][(i + s + b) % 3]; g.fill(); g.strokeStyle = "rgba(90,60,20,.6)"; g.lineWidth = 1; g.stroke(); } } }
  g.fillStyle = "rgba(255,210,150,.35)"; g.fillRect(0, 96, W, 190);
  g.fillStyle = "#e0202e"; g.fillRect(0, 74, W, 20); g.fillStyle = "#fff"; g.font = "900 15px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 4; i++) g.fillText("MAGAZYN  •  PICKI  •  KAWA", 100 + i * 200, 85);
  g.fillStyle = lgr(g, 0, FLOOR - 6, 0, 290, ["#9a9aa8", "#7a7a88"]); g.fillRect(0, FLOOR - 6, W, 20);
  g.fillStyle = "#ffcf3a"; for (let x = 0; x < W; x += 60) { g.save(); g.translate(x, FLOOR - 2); g.transform(1, 0, -.6, 1, 0, 0); g.fillRect(0, 0, 30, 6); g.restore(); }
  return cc; }
function txtF(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pillF(x, y, w, h, r, fill, stroke = OL, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function drawProj(p) { c.save(); c.translate(p.x, p.y);
  if (p.kind === "pierog") { for (let i = 1; i < 5; i++) { c.globalAlpha = .3 - i * .05; c.fillStyle = "#fff"; ell(c, -Math.sign(p.vx) * i * 9, 0, 7 - i, 5 - i * .8); c.fill(); } c.globalAlpha = 1; drawPierog(c, 0, 4, 2.6, p.t * .3); }
  else { const big = p.kind === "mega" ? 1.8 : 1, dir = Math.sign(p.vx); c.strokeStyle = p.kind === "mega" ? "#ff3a6a" : "#ff8ab8"; c.lineCap = "round";
    for (let i = 0; i < 3; i++) { const r = (10 + i * 8 + (p.t % 8)) * big; c.lineWidth = 5 - i; c.globalAlpha = 1 - i * .25; c.beginPath(); c.arc(-dir * 20 * big, 0, r, dir > 0 ? -.8 : PI - .8, dir > 0 ? .8 : PI + .8); c.stroke(); }
    c.globalAlpha = 1; txtF(p.kind === "mega" ? "HUBERT!!!" : "HUBERT!", dir * 4, -2, p.kind === "mega" ? 18 : 12, "#fff", "center", "#c8205a"); }
  c.restore(); }
function drawFx(f) { const k = f.t / f.life;
  if (f.k === "hit" || f.k === "blk") { c.save(); c.translate(f.x, f.y); c.globalAlpha = 1 - k; const r = (f.big ? 30 : 20) * (.5 + k);
    c.fillStyle = f.k === "blk" ? "#8ad0ff" : "#ffe45a"; star5(c, 0, 0, r, r * .45); c.fill(); c.strokeStyle = f.k === "blk" ? "#2a6aca" : "#ff5a2a"; c.lineWidth = 3; c.stroke(); c.restore();
    if (f.big && f.t < 10) txtF("BUM!", f.x, f.y - 30, 22, "#ffe45a", "center", "#c8202a"); }
  else if (f.k === "gas" && f.t >= 0) { const r = 10 + k * 26; c.fillStyle = "rgba(140,200,70," + (.55 * (1 - k)) + ")"; ell(c, f.x, f.y - k * 20, r, r * .8); c.fill(); } }
function hud() {
  const bar = (x, hp, dir, name, wins, meter, col) => { pillF(x, 14, 300, 22, 8, "#3a1a2a", OL, 3); const w = 292 * hp / 100; c.save(); c.beginPath(); c.roundRect(x + 4, 18, 292, 14, 5); c.clip();
      c.fillStyle = hp > 30 ? lgr(c, 0, 18, 0, 32, ["#ffe45a", "#ffb02a"]) : lgr(c, 0, 18, 0, 32, ["#ff7a7a", "#e0202e"]); c.fillRect(dir > 0 ? x + 4 : x + 296 - w, 18, w, 14); c.restore();
      txtF(name, dir > 0 ? x + 4 : x + 296, 48, 16, "#fff", dir > 0 ? "left" : "right");
      for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(dir > 0 ? x + 290 - i * 18 : x + 10 + i * 18, 48, 6, 0, 7); c.fillStyle = i < wins ? "#ffe45a" : "rgba(0,0,0,.35)"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); }
      pillF(dir > 0 ? x + 100 : x + 60, 42, 140, 10, 5, "rgba(0,0,0,.4)", OL, 1.5); c.fillStyle = meter >= 100 && frame % 20 < 10 ? "#fff" : col; c.beginPath(); c.roundRect(dir > 0 ? x + 102 : x + 62 + 136 * (1 - meter / 100), 44, 136 * meter / 100, 6, 3); c.fill(); };
  bar(20, P1.hp, 1, "HUBERT", G.wins[0], P1.meter, "#7ad04a"); bar(480, P2.hp, -1, "TINI", G.wins[1], P2.meter, "#ff5a9a");
  pillF(372, 10, 56, 40, 12, "#fff", OL, 3); txtF(String(Math.ceil(G.timer / 60)), 400, 31, 24, OL, "center", null);
  if (P1.meter >= 100) txtF("💥 SPECJAL = PUPSKO BOMBA!", 400, 66, 14, "#b8ff8a");
  if (P1.combo > 1 && P1.comboT > 0) txtF(P1.combo + " CIOSY!", 120, 90, 22, "#ffe45a", "center", "#c8202a");
}
function drawBubbleF() { if (!bubble) return; const F = bubble.who === "s" ? P2 : P1; if (!F) return;
  const bx = F.x, by = F.y - (F.crouch ? 110 : 150); c.font = "900 13px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 16, x = Math.max(4, Math.min(W - tw - 4, bx - tw / 2)), y = Math.max(74, by);
  pillF(x, y - 22, tw, 21, 10, "#fff", OL, 2); c.fillStyle = /kurw|pierdol|HUBERT/i.test(bubble.txt) ? "#e0202e" : OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, x + tw / 2, y - 11.5); }
function controls() {
  c.fillStyle = lgr(c, 0, 290, 0, H, ["#e0202e", "#a8141e"]); c.fillRect(0, 290, W, H - 290); c.fillStyle = "#fff"; c.fillRect(0, 290, W, 4);
  // Finger-Feld links
  if (stick) { c.globalAlpha = .55; c.beginPath(); c.arc(stick.x0, stick.y0, 44, 0, 7); c.fillStyle = "#fff"; c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(stick.x0 + Math.max(-40, Math.min(40, stick.x - stick.x0)), stick.y0 + Math.max(-40, Math.min(40, stick.y - stick.y0)), 20, 0, 7); c.fillStyle = "#ffe45a"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke(); }
  else { txtF("👆 Lewa strona: palcem ← → chodź", 190, 318, 14, "#fff", "center", "#7a0a14"); txtF("↑ skok   ↓ kucnij   ← od Tini = blok", 190, 344, 13, "#fff", "center", "#7a0a14"); }
  for (const k in BT) { const [x, y, r, ic, lb] = BT[k], on = Object.values(btnHeld).includes(k);
    if (!on) { c.beginPath(); c.arc(x, y + 4, r, 0, 7); c.fillStyle = "rgba(0,0,0,.35)"; c.fill(); }
    const ready = k === "S" && P1 && P1.meter >= 100;
    c.beginPath(); c.arc(x, y + (on ? 3 : 0), r, 0, 7); c.fillStyle = lgr(c, 0, y - r, 0, y + r, on ? ["#fff3a0", "#ffc83a"] : k === "S" ? (ready ? ["#d8ff9a", "#6ac83a"] : ["#ffd0e0", "#ff7aa8"]) : ["#ffffff", "#e0d8e8"]); c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    txtF(ic, x, y - 7 + (on ? 3 : 0), 20, OL, "center", null); txtF(lb, x, y + 15 + (on ? 3 : 0), 11, OL, "center", null); }
  pillF(PAUSEB[0], PAUSEB[1], PAUSEB[2], PAUSEB[3], 12, "rgba(255,255,255,.9)", OL, 2.5); txtF("II", 400, 329, 16, OL, "center", null);
}
function drawArena() { if (!bgF) bgF = makeBgF(); const sx = shake ? (Math.random() - .5) * shake : 0, sy = shake ? (Math.random() - .5) * shake * .5 : 0;
  c.save(); c.beginPath(); c.rect(0, 0, W, 290); c.clip(); c.translate(sx, sy); c.drawImage(bgF, 0, 0, W, 290);
  const order = P1.atk ? [P2, P1] : [P1, P2]; for (const F of order) drawFighter(c, F);
  for (const p of projs) drawProj(p); for (const f of fx) drawFx(f);
  c.restore(); }
function drawPlayF() {
  drawArena(); hud(); drawBubbleF();
  if (ann) { const s = 1 + Math.max(0, (ann.t - 40) / 60) * .3; c.save(); c.translate(400, 160); c.scale(s, s); txtF(ann.txt, 0, 0, ann.txt === "K.O.!" ? 80 : 50, "#ffe45a", "center", "#a8141e"); c.restore(); }
  if (G.phase === "fight" && G.round === 1 && G.timer > 56 * 60) txtF("Tini wrzeszczy na Huberta. Pokaż jej!", 400, 270, 15, "#fff");
  controls();
  if (paused) { c.fillStyle = "rgba(20,12,20,.72)"; c.fillRect(0, 0, W, H); txtF("Pauza", 400, 80, 46); ["▶ Dalej", "↺ Od nowa", "⬅ Menu gry"].forEach((l, i) => { pillF(290, 120 + i * 58, 220, 46, 23, "#fff"); txtF(l, 400, 144 + i * 58, 20, OL, "center", null); }); }
}
function drawTitleF(over) {
  if (!bgF) bgF = makeBgF(); c.drawImage(bgF, 0, 0, W, 290); c.fillStyle = "#a8141e"; c.fillRect(0, 290, W, 80);
  if (!over) { const a = mkF("h", 230, 1), b = mkF("t", 570, -1); a.mouth = frame % 80 < 30 ? 5 : 0; b.mouth = frame % 60 < 40 ? 5 : 0; drawFighter(c, a); drawFighter(c, b); }
  else { drawFighter(c, P1); drawFighter(c, P2); }
  c.fillStyle = "rgba(20,12,20,.35)"; c.fillRect(0, 0, W, 290);
  if (over) { const won = G.wins[0] >= 2; txtF(won ? "HUBERT WYGRYWA!" : "TINI WYGRYWA!", 400, 70, 46, won ? "#ffe45a" : "#ff8ab8", "center", "#a8141e"); txtF("Poziom " + G.lvl + "  •  Rekord: poziom " + bestF, 400, 115, 18);
    if (frame % 70 < 50) txtF(won ? "Dotknij: następna runda (Tini jest silniejsza)" : "Dotknij: jeszcze raz", 400, 335, 18, "#fff"); }
  else { txtF("HUBERT", 400, 70, 58, "#fff", "center", "#a8141e"); txtF("kontra", 400, 112, 22, "#ffe45a"); txtF("TINI", 400, 152, 58, "#ff8ab8", "center", "#a8141e"); txtF("Rekord: poziom " + bestF, 400, 192, 16);
    if (frame % 70 < 50) txtF("Dotknij, aby walczyć!", 400, 335, 20, "#fff"); }
  pillF(12, 8, 110, 40, 20, "#fff"); txtF("⬅ Menu", 67, 29, 17, OL, "center", null);
  if (frame % 300 === 120 && mode === "title") say(pick(["HUBERT!", "Hubert, do roboty!", "Gdzie są picki?!"]), 1, "s");
}
function renderF() { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); if (mode === "title") drawTitleF(false); else if (mode === "over") drawTitleF(true); else drawPlayF(); }
let lastF = performance.now(), accF = 0;
function loopF(now) { accF += Math.min(100, now - lastF); lastF = now; while (accF >= 1000 / 60) { updateF(); accF -= 1000 / 60; } musicTick(); renderF(); requestAnimationFrame(loopF); }
requestAnimationFrame(loopF);
window.__f = { get G() { return G; }, get P1() { return P1; }, get P2() { return P2; }, get mode() { return mode; }, press, inp };
