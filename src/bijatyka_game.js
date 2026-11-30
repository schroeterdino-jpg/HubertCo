// ================= Hubert Fighter: Street-Fighter-Stil =================
const SAVEF = "hubert-fighter2";
let bestF = 0; try { bestF = +localStorage.getItem(SAVEF) || 0; } catch (e) { }
const FLOOR = 272, PI = Math.PI;
let frame = 0, mode = "title", paused = false, shake = 0, hitStop = 0, slow = 0, flash = 0, modeT = 0;
const cam = { x: 400, y: 145, z: 1, tx: 400, ty: 145, tz: 1 };
const SAYF = {
  fb: ["Pierogi!", "Masz pieroga!"], up: ["Polska!", "Do góry!"], tor: ["Pupsko!", "Przepraszam!"], sup: ["Pierogi burza!"],
  hit: ["Kurwa!", "Auć!", "Ja pierdolę!"], win: ["Polska gurom!", "I po krzyku!"], lose: ["Ja pierdolę!", "Kurwa mać!"],
  ann: ["Runda pierwsza!", "Runda druga!", "Runda trzecia!", "Walcz!", "Nokaut!", "Koniec czasu!", "Perfekcyjnie!", "Mistrz magazynu!"], vs: ["Dawaj!", "Chodź tu!"],
};
// ---------- Figuren-Daten
const CH = {
  h: { id: "h", name: "HUBERT", voice: "h", S: 1.16, T: 46, L: [30, 30], A: [25, 24], pw: 15, sw: 19, belly: 7, walk: 2.9, dmg: 1,
    skin: ["#ffe2cc", "#f6c09c", "#d98f68"], top: ["#ffffff", "#d6d6e2"], sleeve: "#f2f2f6", pants: ["#2a3a6a", "#1e2a50"], shoe: "#ffffff", stripe: "#e0202e", belt: "#2a2a30" },
  t: { id: "t", name: "TINI", voice: "s", S: 1.16, T: 44, L: [29, 29], A: [24, 23], pw: 18, sw: 20, belly: 10, walk: 2.4, dmg: 1.05,
    skin: ["#ffeee2", "#f6cfae", "#e0a888"], top: ["#e04a82", "#a8285a"], sleeve: "#c8326a", pants: ["#3a2a4a", "#2a1e38"], shoe: "#2a2a30", belt: "#5a3a1e",
    proj: "krzyk", sp2: "spin", stage: "MAGAZYN",
    lines: { taunt: /*s*/["HUBERT!", "Hubert, do roboty!", "Gdzie są picki?!", "Ty leniu!", "Słyszysz mnie?!"], hit: /*s*/["Auć!", "Ty łobuzie!"], sp: /*s*/["HUBERT!!!", "Cisza!"], win: /*s*/["I co, Hubert?!", "Do roboty!"], intro: /*s*/["Znowu ty, Hubert?!"], sup: /*s*/["Mega krzyk!"] } },
  d: { id: "d", name: "DINO", voice: "d", S: 1.2, T: 47, L: [31, 31], A: [26, 25], pw: 15, sw: 21, belly: 2, walk: 3.1, dmg: 1.1,
    skin: ["#ffe0c8", "#f2bf98", "#d8946a"], top: ["#3a3a48", "#1c1c26"], sleeve: "#2a2a36", pants: ["#5a5a66", "#3a3a44"], shoe: "#1e1e24", belt: "#111118",
    proj: "karton", sp2: "rush", stage: "PAUZA",
    lines: { taunt: /*d*/["Pause ist vorbei!", "Wo sind die Picks?", "Schneller, Hubert!", "Hubert! Arbeiten!"], hit: /*d*/["Meine Frisur!", "Aua!"], sp: /*d*/["Achtung!", "Karton!"], win: /*d*/["Ab an die Arbeit!"], intro: /*d*/["Na, Hubert? Pause machen?"], sup: /*d*/["Jetzt reicht's!"] } },
  s: { id: "s", name: "SANDRA", voice: "s", S: 1.12, T: 44, L: [29, 29], A: [24, 23], pw: 15, sw: 18, belly: 3, walk: 3.2, dmg: 1.12,
    skin: ["#ffe6d4", "#f6cfae", "#e0a888"], top: ["#4a4a5a", "#22222c"], sleeve: "#f6cfae", pants: ["#4a5a9a", "#2a3a6a"], shoe: "#2a2a30", belt: "#6a3e1e", tattoo: true,
    proj: "kawa", sp2: "rise", stage: "RAMPA",
    lines: { taunt: /*s*/["Mam cię!", "Czekaj no!", "Kawa!", "Szybciej, Hubert!"], hit: /*s*/["Auć!", "Hej!"], sp: /*s*/["Kawa leci!", "Masz!"], win: /*s*/["Za słaby, Hubert!"], intro: /*s*/["Kawy, Hubert?"], sup: /*s*/["Kawowy sztorm!"] } },
};
const LADDER = ["t", "d", "s"];
// ---------- Posen (Füße/Hände relativ zum Fußpunkt, vorne = +x)
const STAND = { h: [0, -55], l: .12, fF: [24, 0], fB: [-27, 0], hF: [34, -111], hB: [15, -104], hd: 0 };
const CROUCH = { h: [4, -33], l: .32, fF: [30, 0], fB: [-22, 0], hF: [38, -80], hB: [20, -74], hd: .12 };
const AIRP = { h: [0, -58], l: .05, fF: [18, -26], fB: [-14, -32], hF: [32, -114], hB: [12, -110], hd: 0 };
const HITH = { h: [-8, -54], l: -.42, fF: [22, 0], fB: [-30, 0], hF: [-8, -86], hB: [-24, -78], hd: -.4 };
const HITL = { h: [-2, -50], l: .55, fF: [24, 0], fB: [-26, 0], hF: [26, -60], hB: [10, -58], hd: .4 };
const BLOCK = { h: [-3, -55], l: -.04, fF: [22, 0], fB: [-28, 0], hF: [22, -118], hB: [20, -100], hd: -.1 };
const CBLOCK = { h: [0, -33], l: .2, fF: [28, 0], fB: [-22, 0], hF: [30, -86], hB: [26, -70], hd: .1 };
const FALLP = { h: [0, -50], l: -.7, fF: [30, -20], fB: [10, -12], hF: [-30, -100], hB: [-40, -86], hd: -.5 };
const WINP = { h: [0, -56], l: .02, fF: [18, 0], fB: [-20, 0], hF: [10, -178], hB: [-8, -100], hd: -.15 };
// ---------- Angriffe
function mv(o) { return Object.assign({ base: "stand", chain: {}, hits: [], dur: 20, kf: [[0, {}]] }, o); }
function buildMoves(C) {
  const d = C.dmg, M = {};
  M.P1 = mv({ dur: 14, snd: 1, kf: [[0, {}], [3, { hF: [42, -114] }], [5, { hF: [88, -113], l: .24 }], [8, { hF: [88, -113], l: .24 }], [14, {}]], hits: [{ a: 5, b: 7, box: [26, -130, 100, -96], dmg: 5 * d, st: 13, kb: 2, lvl: "h" }], chain: { P: "P2", K: "K1" }, sp: 1, trail: "hF" });
  M.P2 = mv({ dur: 20, snd: 2, kf: [[0, {}], [4, { hB: [6, -104], l: -.06 }], [7, { hB: [96, -112], l: .42, h: [8, -53], fF: [32, 0], hF: [22, -106] }], [11, { hB: [96, -112], l: .42, h: [8, -53], fF: [32, 0], hF: [22, -106] }], [20, {}]], hits: [{ a: 7, b: 9, box: [28, -130, 108, -96], dmg: 7 * d, st: 15, kb: 3, lvl: "h" }], chain: { P: "P3", K: "LAU" }, sp: 1, trail: "hB" });
  M.P3 = mv({ dur: 28, snd: 3, kf: [[0, {}], [6, { hF: [-8, -118], l: -.14 }], [10, { hF: [84, -128], hB: [2, -100], l: .46, h: [6, -54] }], [14, { hF: [84, -128], hB: [2, -100], l: .46, h: [6, -54] }], [28, {}]], hits: [{ a: 10, b: 13, box: [24, -146, 100, -100], dmg: 11 * d, st: 19, kb: 8, lvl: "h" }], sp: 1, trail: "hF" });
  M.K1 = mv({ dur: 26, snd: 2, kf: [[0, {}], [6, { fF: [30, -42], l: -.16 }], [10, { fF: [100, -102], l: -.46, hF: [12, -118], hB: [-14, -104] }], [15, { fF: [100, -102], l: -.46, hF: [12, -118], hB: [-14, -104] }], [26, {}]], hits: [{ a: 10, b: 14, box: [36, -124, 114, -80], dmg: 9 * d, st: 17, kb: 6, lvl: "h" }], chain: { K: "K2" }, sp: 1, trail: "fF" });
  M.K2 = mv({ dur: 32, snd: 3, kf: [[0, {}], [8, { fB: [-6, -44], l: .24 }], [12, { fB: [108, -88], fF: [-6, 0], l: -.5, h: [-4, -56] }], [17, { fB: [108, -88], fF: [-6, 0], l: -.5, h: [-4, -56] }], [32, {}]], hits: [{ a: 12, b: 16, box: [36, -112, 118, -66], dmg: 11 * d, st: 19, kb: 10, lvl: "h" }], sp: 1, trail: "fB" });
  M.LAU = mv({ dur: 30, snd: 3, kf: [[0, {}], [6, { fF: [22, -52] }], [10, { fF: [54, -156], l: -.58, hF: [4, -110] }], [16, { fF: [54, -156], l: -.58, hF: [4, -110] }], [30, {}]], hits: [{ a: 10, b: 14, box: [14, -176, 76, -80], dmg: 9 * d, st: 30, kb: 2, lvl: "h", launch: -11 }], sp: 1, trail: "fF" });
  M.CP = mv({ base: "crouch", dur: 13, snd: 1, kf: [[0, {}], [3, {}], [5, { hF: [84, -78], l: .4 }], [8, { hF: [84, -78], l: .4 }], [13, {}]], hits: [{ a: 5, b: 7, box: [28, -92, 96, -60], dmg: 4 * d, st: 11, kb: 2, lvl: "h" }], chain: { P: "CP", K: "CK" }, sp: 1, trail: "hF" });
  M.CK = mv({ base: "crouch", dur: 30, snd: 2, kf: [[0, {}], [7, { fF: [40, -6], l: .05 }], [11, { fF: [110, -6], l: -.2, h: [-8, -28] }], [17, { fF: [110, -6], l: -.2, h: [-8, -28] }], [30, {}]], hits: [{ a: 11, b: 15, box: [36, -22, 118, 2], dmg: 8 * d, st: 20, kb: 3, lvl: "l", kd: 1 }], sp: 1, trail: "fF" });
  M.JP = mv({ base: "air", air: 1, dur: 30, snd: 1, kf: [[0, {}], [4, { hF: [74, -88], l: .34 }], [26, { hF: [74, -88], l: .34 }], [30, {}]], hits: [{ a: 4, b: 22, box: [26, -112, 90, -64], dmg: 6 * d, st: 15, kb: 3, lvl: "o" }] });
  M.JK = mv({ base: "air", air: 1, dur: 30, snd: 2, kf: [[0, {}], [4, { fF: [70, 6], fB: [-20, -42], l: -.16 }], [26, { fF: [70, 6], fB: [-20, -42], l: -.16 }], [30, {}]], hits: [{ a: 4, b: 24, box: [26, -36, 88, 24], dmg: 8 * d, st: 17, kb: 4, lvl: "o" }], trail: "fF" });
  const projMove = (kind, title) => mv({ special: 1, dur: 40, snd: 0, title, kf: [[0, {}], [6, { hF: [-2, -98], hB: [-12, -92], l: -.18 }], [12, { hF: [88, -100], hB: [80, -92], l: .38, h: [6, -52], fF: [34, 0] }], [28, { hF: [88, -100], hB: [80, -92], l: .38, h: [6, -52], fF: [34, 0] }], [40, {}]], proj: { f: 12, kind } });
  const riseMove = () => mv({ special: 1, dur: 46, snd: 3, inv: [1, 9], rise: 1, kf: [[0, { h: [2, -38], hF: [30, -72], l: .2 }], [4, { hF: [44, -154], l: .12 }], [14, { hF: [30, -196], hB: [0, -110], l: .16, fF: [20, -20], fB: [-10, -40] }], [46, { hF: [30, -196], hB: [0, -110], l: .16, fF: [20, -20], fB: [-10, -40] }]], vel: [4, 2.2, -12.6], hits: [{ a: 4, b: 9, box: [4, -210, 64, -60], dmg: 8 * d, st: 30, kb: 2, lvl: "h", launch: -10 }, { a: 10, b: 16, box: [4, -220, 64, -100], dmg: 6 * d, st: 30, kb: 3, lvl: "h", launch: -9 }], trail: "hF" });
  const spinMove = () => mv({ special: 1, dur: 52, snd: 3, spin: 1, kf: [[0, {}], [6, { fF: [40, -60], l: -.1 }], [10, { fF: [96, -96], fB: [-30, -40], l: -.3, hF: [10, -120], hB: [-20, -110] }], [44, { fF: [96, -96], fB: [-30, -40], l: -.3, hF: [10, -120], hB: [-20, -110] }], [52, {}]], vel: [6, 4.4, -4.5], grav: .2, hits: [{ a: 10, b: 13, box: [-80, -130, 96, -60], dmg: 5 * d, st: 15, kb: 2, lvl: "h" }, { a: 20, b: 23, box: [-80, -130, 96, -60], dmg: 5 * d, st: 15, kb: 2, lvl: "h" }, { a: 30, b: 34, box: [-80, -130, 96, -60], dmg: 6 * d, st: 18, kb: 6, lvl: "h", kd: 1 }], trail: "fF" });
  const rushMove = () => mv({ special: 1, dur: 40, snd: 3, kf: [[0, {}], [6, { l: .7, h: [-8, -50], hF: [10, -90], hB: [-10, -86] }], [30, { l: .9, h: [6, -46], hF: [-6, -80], hB: [-20, -78], fB: [-40, -6] }], [40, {}]], slide: [8, 28, 7.5], hits: [{ a: 8, b: 28, box: [10, -150, 70, -80], dmg: 11 * d, st: 20, kb: 9, lvl: "h", kd: 1 }] });
  if (C.id === "h") {
    M.FB = projMove("pierog", "Pierogi!"); M.UP = riseMove(); M.TOR = spinMove();
    M.SUP = mv({ special: 1, super: 1, title: "PIEROGI BURZA!", dur: 60, snd: 0, kf: [[0, {}], [8, { hF: [-6, -100], hB: [-16, -94], l: -.25 }], [14, { hF: [96, -104], hB: [90, -96], l: .45, h: [8, -50], fF: [36, 0] }], [50, { hF: [96, -104], hB: [90, -96], l: .45, h: [8, -50], fF: [36, 0] }], [60, {}]], proj: { f: 14, kind: "megapierog" } });
  } else {
    M.PROJ = projMove(C.proj); M.SP2 = C.sp2 === "spin" ? spinMove() : C.sp2 === "rise" ? riseMove() : rushMove();
    if (C.id === "t") M.SUP = mv({ special: 1, super: 1, title: "MEGA KRZYK!", dur: 66, kf: [[0, {}], [10, { hF: [20, -130], hB: [10, -126], l: -.3, hd: -.3 }], [16, { hF: [80, -120], hB: [70, -110], l: .4, hd: .1 }], [56, { hF: [80, -120], hB: [70, -110], l: .4 }], [66, {}]], proj: { f: 16, kind: "megakrzyk" } });
    if (C.id === "d") M.SUP = mv({ special: 1, super: 1, title: "JETZT REICHT'S!", dur: 64, kf: [[0, {}], [8, { l: .8, h: [-8, -48] }], [56, { l: .95, h: [6, -44], hF: [-4, -80], fB: [-44, -8] }], [64, {}]], slide: [8, 56, 9.5], hits: [10, 20, 30, 40, 50].map((a, i) => ({ a, b: a + 4, box: [0, -150, 80, -70], dmg: 5 * d, st: 22, kb: i === 4 ? 12 : 1, lvl: "h", kd: i === 4 ? 1 : 0 })) });
    if (C.id === "s") M.SUP = mv({ special: 1, super: 1, title: "KAWOWY SZTORM!", dur: 64, kf: [[0, {}], [8, { hF: [20, -170], hB: [-10, -168], l: -.2, hd: -.3 }], [56, { hF: [20, -170], hB: [-10, -168], l: -.2 }], [64, {}]], rain: [14, 20, 26, 32, 38, 44] });
  }
  for (const k in M) M[k].name = k;
  return M;
}
// ---------- Kämpfer
function mkF(id, x, face) { const C = CH[id];
  return { C, M: buildMoves(C), x, y: FLOOR, vx: 0, vy: 0, face, hp: 100, hpShow: 100, meter: 0, st: "idle", t: 0, cur: null, stun: 0, ground: true, juggle: 0, inv: 0,
    intent: { x: 0, down: false, jump: false }, walkPh: 0, mouth: 0, trail: [], combo: 0, comboShow: 0, hitLow: false }; }
let G = null, P1 = null, P2 = null, projs = [], fx = [], ann = null;
function newRun() { G = { stage: 0, loop: 0, wins: [0, 0], round: 1 }; toVs(); }
function toVs() { mode = "vs"; modeT = 0; const C = CH[LADDER[G.stage]]; setTimeout(() => say(pick(C.lines.intro), 3, C.voice), 500); setTimeout(() => say(pick(SAYF.vs), 3), 1900); playSong("menu"); }
function startMatch() { G.wins = [0, 0]; G.round = 1; mode = "play"; startRound(); playSong("kanal"); }
function startRound() {
  P1 = mkF("h", 260, 1); P2 = mkF(LADDER[G.stage], 540, -1); projs = []; fx = []; G.timer = 60 * 60; G.phase = "intro"; G.phaseT = 0; G.freeze = 0;
  G.ai = { t: 40, q: [], walk: 0, wdir: 0, blockFor: null, blockOn: false };
  G.diff = G.stage * .8 + G.loop * 1.6;
  playClip(SAYF.ann[Math.min(2, G.round - 1)], "h"); ann = { txt: "Runda " + G.round, t: 75 }; cam.tz = 1;
}
// ---------- Eingabe: linke Hälfte Finger (8 Richtungen), rechts Tasten
const BT = { P: [520, 330, 36, "👊", "Cios"], K: [612, 330, 36, "🦶", "Kopniak"], S: [712, 326, 42, "💥", "Super"] };
const PAUSEB = [380, 306, 40, 44];
let stick = null, rawX = 0, rawY = 0, prevUp = false, buf = null; const hist = [], btnHeld = {}, keys = {};
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
function btnAt(x, y) { for (const k in BT) { const [bx, by, r] = BT[k]; if (Math.hypot(x - bx, y - by) < r + 12) return k; } return null; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e);
  if (mode !== "play" || paused) { tapF(x, y); return; }
  if (x > PAUSEB[0] - 6 && x < PAUSEB[0] + PAUSEB[2] + 6 && y > PAUSEB[1] - 6) { paused = true; return; }
  const b = btnAt(x, y); if (b) { btnHeld[e.pointerId] = b; buf = { b, f: frame }; return; }
  if (x < 400) { stick = { id: e.pointerId, x0: x, y0: y, x, y }; readStick(); } });
cv.addEventListener("pointermove", e => { if (!stick || stick.id !== e.pointerId) return; const [x, y] = stageXY(e); stick.x = x; stick.y = y;
  const dx = x - stick.x0, dy = y - stick.y0, dd = Math.hypot(dx, dy); if (dd > 46) { stick.x0 = x - dx / dd * 46; stick.y0 = y - dy / dd * 46; } readStick(); });
const upF = e => { if (stick && stick.id === e.pointerId) { stick = null; rawX = 0; rawY = 0; } delete btnHeld[e.pointerId]; };
cv.addEventListener("pointerup", upF); cv.addEventListener("pointercancel", upF);
function readStick() { const dx = stick.x - stick.x0, dy = stick.y - stick.y0; if (Math.hypot(dx, dy) < 15) { rawX = 0; rawY = 0; return; }
  const a = Math.atan2(dy, dx), s = Math.round(a / (PI / 4));
  const map = { 0: [1, 0], 1: [1, 1], 2: [0, 1], 3: [-1, 1], 4: [-1, 0], "-4": [-1, 0], "-3": [-1, -1], "-2": [0, -1], "-1": [1, -1] }; [rawX, rawY] = map[s]; }
addEventListener("keydown", e => { ac(); if (mode !== "play") { if (e.key === "Enter" || e.key === " ") tapF(400, 200); return; } if (keys[e.key]) return; keys[e.key] = 1;
  const b = { a: "P", j: "P", s: "K", k: "K", d: "S", l: "S" }[e.key]; if (b) buf = { b, f: frame }; if (e.key === "Escape") window.pjBack(); kbDir(); });
addEventListener("keyup", e => { delete keys[e.key]; kbDir(); });
function kbDir() { if (stick) return; rawX = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); rawY = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); }
function numpad(face) { const fx = rawX * face; return (rawY > 0 ? 0 : rawY < 0 ? 6 : 3) + (fx < 0 ? 1 : fx > 0 ? 3 : 2); }
function seq(list, win) { let i = 0; for (const h of hist) { if (frame - h.f > win) continue; if (list[i].includes(h.d)) { i++; if (i === list.length) return true; } } return false; }
function motion(F) { const now = numpad(F.face), last = hist.length ? hist[hist.length - 1].d : 5;
  if ([3, 2].includes(now) && seq([[6], [2, 3]], 24) && !seq([[2, 1], [6]], 10)) return "dp";
  if ([6, 3].includes(now) || last === 6) { if (seq([[2, 1, 3], [6]], 22)) return "qcf"; }
  if ([4, 1].includes(now) || last === 4) { if (seq([[2, 3, 1], [4]], 22)) return "qcb"; }
  return null; }
function tapF(x, y) {
  if (mode === "title") { if (x < 130 && y < 60) { location.href = "index.html"; return; } newRun(); return; }
  if (mode === "vs") { if (modeT > 30) startMatch(); return; }
  if (mode === "over") { if (x < 130 && y < 60) { location.href = "index.html"; return; } toVs(); return; }
  if (mode === "champ") { if (x < 130 && y < 60) { location.href = "index.html"; return; } if (modeT > 60) { G.stage = 0; G.loop++; toVs(); } return; }
  if (paused) { if (x > 290 && x < 510 && y > 110 && y < 154) paused = false; else if (x > 290 && x < 510 && y > 162 && y < 206) { paused = false; startMatch(); } else if (x > 290 && x < 510 && y > 214 && y < 258) { paused = false; mode = "title"; song = null; } }
}
window.pjBack = () => { if (mode === "play") { paused = !paused; return true; } location.href = "index.html"; return true; };
window.pjPause = () => { if (mode === "play") paused = true; };
// ---------- Befehle
function idleLike(F) { return ["idle", "walk", "crouch"].includes(F.st); }
function cmdFor(F, b) { const air = !F.ground && F.st === "jump", cr = F.ground && F.intent.down;
  if (b === "S") return F.meter >= 100 && F.ground ? "SUP" : null;
  if (!air && F.C.id === "h") { const m = motion(F); if (b === "P" && m === "dp") return "UP"; if (b === "P" && m === "qcf") return "FB"; if (b === "K" && (m === "qcb" || m === "qcf")) return "TOR"; }
  if (air) return b === "P" ? "JP" : "JK";
  if (F.st === "atk" && F.cur && F.cur.conn && F.cur.m.chain[b]) return F.cur.m.chain[b];
  return cr ? (b === "P" ? "CP" : "CK") : (b === "P" ? "P1" : "K1"); }
function canStart(F, name) { const m = F.M[name]; if (!m || G.phase !== "fight") return false;
  if (m.air) return F.st === "jump";
  if (idleLike(F)) return true;
  if (F.st === "atk" && F.cur && F.cur.conn && !F.cur.m.special) { const lastB = Math.max(...F.cur.m.hits.map(h => h.b)); if (F.cur.t > lastB + 12) return false;
    if (Object.values(F.cur.m.chain).includes(name)) return true; if (m.special && F.cur.m.sp) return true; }
  return false; }
function startMove(F, name) { const m = F.M[name]; F.st = "atk"; F.t = 0; F.cur = { m, t: 0, done: {}, conn: false, id: frame }; F.mouth = 14; F.trail = [];
  if (m.snd) noise(.07 + m.snd * .02, .04 + m.snd * .015, 1800 + m.snd * 500);
  if (m.super) { F.meter = 0; G.freeze = 46; G.freezeBy = F; flash = 46; cam.tz = 1.18; ann = { txt: m.title, t: 46, small: 1 }; tone(200, 1200, .5, .08, "sawtooth"); tone(300, 1500, .5, .06, "square", .05);
    if (F.C.id === "h") say(pick(SAYF.sup), 3); else say(pick(F.C.lines.sup), 3, F.C.voice); }
  else if (m.special) { if (F.C.id === "h") say(pick(name === "FB" ? SAYF.fb : name === "UP" ? SAYF.up : SAYF.tor), 2); else if (Math.random() < .6) say(pick(F.C.lines.sp), 2, F.C.voice);
    if (name === "TOR") sFart(); }
}
// ---------- Treffer
function hurtBox(F) { const S = F.C.S, cr = (F.st === "crouch" || (F.st === "atk" && F.cur.m.base === "crouch") || (F.st === "block" && F.crouchBlk) || (F.st === "hit" && F.hitLow && F.ground));
  return [F.x - 24 * S, F.y - (cr ? 100 : 152) * S, F.x + 24 * S, F.y]; }
function worldBox(F, b) { const S = F.C.S, x0 = F.x + F.face * b[0] * S, x1 = F.x + F.face * b[2] * S; return [Math.min(x0, x1), F.y + b[1] * S, Math.max(x0, x1), F.y + b[3] * S]; }
const overlap = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
function hittable(D) { if (D.st === "kd" || D.st === "ko" || D.inv > 0 || D.st === "rise") return false; if (D.st === "fall") return D.juggle < 4 && !D.koed; return true; }
function blocks(D, lvl) { if (!["idle", "walk", "crouch", "block"].includes(D.st) || !D.ground) return false; if (D.intent.x !== -D.face) return false;
  const cr = D.intent.down; if (lvl === "l" && !cr) return false; if (lvl === "o" && cr) return false; D.crouchBlk = cr; return true; }
function applyHit(A, D, h, px, py, special) {
  const away = Math.sign(D.x - A.x) || -D.face;
  if (blocks(D, h.lvl)) { D.st = "block"; D.t = 0; D.stun = Math.round(h.st * .7); D.vx = away * h.kb * .9; if (special) D.hp = Math.max(1, D.hp - h.dmg * .15);
    fx.push({ k: "blk", x: px, y: py, t: 0, life: 14 }); tone(1500, 900, .06, .07, "square"); hitStop = 4; A.meter = Math.min(100, A.meter + 3); D.meter = Math.min(100, D.meter + 4); return; }
  const scale = A.combo >= 2 ? Math.max(.4, 1 - (A.combo - 1) * .12) : 1, dmg = h.dmg * scale;
  D.hp = Math.max(0, D.hp - dmg); A.combo++; A.comboShow = 70; A.meter = Math.min(100, A.meter + h.dmg * 1.4); D.meter = Math.min(100, D.meter + h.dmg * .8);
  hitStop = h.dmg > 9 ? 8 : 5; shake = Math.max(shake, h.dmg > 9 ? 8 : 4); D.cur = null; D.trail = [];
  fx.push({ k: "hit", x: px, y: py, t: 0, life: 16, big: h.dmg > 9, w: ["BUM!", "ŁUP!", "BACH!"][A.combo % 3] }); noise(.11, .15, 700 + Math.random() * 400); tone(160, 50, .14, .11, "square");
  if (h.dmg > 9) tone(90, 40, .2, .1, "sawtooth");
  if (D.C.id === "h") { if (Math.random() < .45) say(pick(SAYF.hit), 2); } else if (Math.random() < .35) say(pick(D.C.lines.hit), 2, D.C.voice);
  if (D.ground && D.st !== "fall" && !h.launch && !h.kd && D.hp > 0) { D.st = "hit"; D.t = 0; D.stun = h.st; D.vx = away * h.kb; D.hitLow = h.lvl === "l" || D.intent.down; }
  else { D.st = "fall"; D.t = 0; D.ground = false; D.vy = h.launch || (D.hp <= 0 ? -8 : -5.5); D.vx = away * (h.kb * .35 + 1.6); D.juggle++; }
  if (D.hp <= 0) KO(A, D);
}
function KO(A, D) { G.phase = "ko"; G.phaseT = 0; slow = 70; D.koed = 1; if (D.st !== "fall") { D.st = "fall"; D.ground = false; D.vy = -8; D.vx = (Math.sign(D.x - A.x) || 1) * 3; }
  playClip(A.hp >= 100 ? "Perfekcyjnie!" : "Nokaut!", "h"); ann = { txt: A.hp >= 100 ? "PERFEKCYJNIE!" : "K.O.!", t: 150 }; G.wins[A === P1 ? 0 : 1]++; song = null; cam.tz = 1.14;
  setTimeout(() => { if (A === P1) say(pick(SAYF.win), 3); else say(pick(A.C.lines.win), 3, A.C.voice); }, 1600); }
// ---------- Geschosse
function spawnProj(F, kind) { const S = F.C.S, x = F.x + F.face * 80 * S, y = F.y - 100 * S, v = F.face;
  const p = { kind, x, y, vx: v * 5.6, vy: 0, g: 0, own: F, dmg: 9 * F.C.dmg, hits: 1, cd: 0, t: 0, r: 22 };
  if (kind === "karton") { p.vx = v * 5.2; p.vy = -6.5; p.g = .3; p.r = 20; }
  if (kind === "kawa") { p.vx = v * 6.2; p.vy = -2.5; p.g = .12; p.r = 18; }
  if (kind === "krzyk") { p.vx = v * 4.8; p.r = 26; }
  if (kind === "megapierog" || kind === "megakrzyk") { p.vx = v * 5.4; p.hits = 6; p.dmg = 5.2 * F.C.dmg; p.r = 46; p.big = 1; }
  projs.push(p); if (kind === "pierog" || kind === "megapierog") tone(400, 900, .2, .07, "triangle"); else if (kind.includes("krzyk")) tone(240, 140, .5, .08, "sawtooth"); else noise(.1, .06, 1500); }
function updProjs() {
  for (const p of projs) { p.t++; p.vy += p.g; p.x += p.vx; p.y += p.vy; if (p.cd > 0) p.cd--; const O = p.own === P1 ? P2 : P1;
    if (p.cd <= 0 && hittable(O) && overlap([p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r], hurtBox(O))) { applyHit(p.own, O, { dmg: p.dmg, st: 18, kb: p.big ? 1.5 : 4, lvl: "h", launch: p.big && p.hits === 1 ? -8 : 0 }, p.x, p.y, true); p.hits--; p.cd = 7; if (p.hits <= 0) p.dead = true; }
    if (p.y > FLOOR - 6 && p.g) { p.dead = true; fx.push({ k: "dust", x: p.x, y: FLOOR, t: 0, life: 20 }); noise(.12, .07, 600); }
    if (p.x < -80 || p.x > 880) p.dead = true; }
  for (const a of projs) for (const b of projs) if (a !== b && a.own !== b.own && !a.dead && !b.dead && Math.abs(a.x - b.x) < (a.r + b.r) * .7 && Math.abs(a.y - b.y) < 60) {
    if (a.big && !b.big) b.dead = true; else if (b.big && !a.big) a.dead = true; else { a.dead = b.dead = true; } fx.push({ k: "hit", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0, life: 16, big: 1, w: "BUM!" }); noise(.15, .12, 1100); }
  projs = projs.filter(p => !p.dead);
}
// ---------- KI
function aiThink(T, H) { const ai = G.ai, L = G.diff, d = Math.abs(H.x - T.x); T.intent.jump = false;
  if (T.st === "atk") { if (ai.q.length && T.cur.conn) { const n = ai.q[0]; if (canStart(T, n)) { ai.q.shift(); startMove(T, n); } } else if (!T.cur.conn && T.cur.t > 20) ai.q = []; return; }
  if (T.st === "jump") { if (T.vy > -2 && d < 130 && Math.random() < .2 + L * .05 && canStart(T, "JK")) startMove(T, "JK"); return; }
  if (!idleLike(T) && T.st !== "block") return;
  const threat = (H.st === "atk" && H.cur && H.cur.m.hits.length && d < 190) || projs.some(p => p.own === H && Math.abs(p.x - T.x) < 170 && Math.sign(T.x - p.x) === Math.sign(p.vx)) || (H.st === "jump" && d < 160);
  const tid = H.cur ? H.cur.id : projs.length ? "p" + projs.length : "j";
  if (threat) { if (ai.blockFor !== tid) { ai.blockFor = tid; ai.blockOn = Math.random() < Math.min(.85, .28 + L * .12); }
    if (H.st === "jump" && T.C.sp2 === "rise" && H.vy > -3 && d < 150 && Math.random() < .25 + L * .08) { startMove(T, "SP2"); return; }
    if (ai.blockOn) { T.intent.x = -T.face; T.intent.down = !!(H.cur && H.cur.m.hits.some(h => h.lvl === "l")); return; } }
  T.intent.down = false;
  if (ai.walk > 0) { ai.walk--; T.intent.x = ai.wdir * T.face; } else T.intent.x = 0;
  if (--ai.t > 0) return; ai.t = Math.max(7, 26 - L * 4) + (Math.random() * 16 | 0); const r = Math.random(), myProj = projs.some(p => p.own === T);
  if (T.meter >= 100 && d < 260 && r < .5) { startMove(T, "SUP"); return; }
  if (d > 250) { if (r < .35 && !myProj) startMove(T, "PROJ"); else if (r < .7) { ai.walk = 30; ai.wdir = 1; } else if (r < .82) { T.intent.jump = true; T.intent.x = T.face; } }
  else if (d > 120) { if (r < .2 && !myProj) startMove(T, "PROJ"); else if (r < .38 && T.C.sp2 !== "rise") startMove(T, "SP2"); else if (r < .5) { T.intent.jump = true; T.intent.x = T.face; } else if (r < .88) { ai.walk = 18; ai.wdir = 1; } else { ai.walk = 14; ai.wdir = -1; } }
  else { const combos = [["P1", "P2", "P3"], ["P1", "P2", "LAU"], ["CP", "CP", "CK"], ["K1", "K2"], ["P1", "K1", "K2"], ["CP", "CK"]];
    if (r < .62) { const cb = pick(combos).slice(); if (L > 1 && Math.random() < .4) cb.push("SP2"); else if (L > .5 && Math.random() < .3) cb.push("PROJ"); startMove(T, cb[0]); ai.q = cb.slice(1); }
    else if (r < .72) { ai.walk = 16; ai.wdir = -1; } else if (r < .8 && T.C.sp2 === "rise") startMove(T, "SP2"); else { ai.blockOn = true; ai.blockFor = "x"; T.intent.x = -T.face; ai.t = 18; } }
}
// ---------- Update
function physics(F, O) {
  F.t++; if (F.mouth > 0) F.mouth--; if (F.inv > 0) F.inv--; if (F.comboShow > 0) F.comboShow--;
  if (["idle", "walk", "crouch", "jump"].includes(O.st)) F.combo = 0;
  const S = F.C.S;
  switch (F.st) {
    case "fall": F.vy += .5; F.x += F.vx; F.y += F.vy; if (F.y >= FLOOR) { F.y = FLOOR; F.ground = true; F.vy = 0; F.vx = 0; F.st = F.koed ? "ko" : "kd"; F.t = 0; F.juggle = 0; shake = Math.max(shake, 5); fx.push({ k: "dust", x: F.x, y: FLOOR, t: 0, life: 24, big: 1 }); noise(.2, .12, 380); } break;
    case "kd": if (F.t > 34) { F.st = "rise"; F.t = 0; F.inv = 24; } break;
    case "rise": if (F.t > 18) { F.st = "idle"; F.t = 0; } break;
    case "ko": case "win": break;
    case "hit": case "block": F.stun--; F.x += F.vx; F.vx *= .8; if (F.stun <= 0) { F.st = "idle"; F.t = 0; } break;
    case "jump": F.vy += .55; F.x += F.vx; F.y += F.vy; if (F.y >= FLOOR) { F.y = FLOOR; F.vy = 0; F.ground = true; F.st = "idle"; F.t = 0; fx.push({ k: "dust", x: F.x, y: FLOOR, t: 0, life: 16 }); } break;
    case "atk": { const c0 = F.cur, m = c0.m; c0.t++;
      if (m.vel && c0.t === m.vel[0]) { F.vx = F.face * m.vel[1]; F.vy = m.vel[2]; F.ground = false; }
      if (m.inv) F.inv = c0.t >= m.inv[0] && c0.t <= m.inv[1] ? 1 : 0;
      if (m.slide && c0.t >= m.slide[0] && c0.t <= m.slide[1]) { F.x += F.face * m.slide[2]; if (c0.t % 4 === 0) fx.push({ k: "dust", x: F.x - F.face * 20, y: FLOOR, t: 0, life: 14 }); }
      if (m.proj && c0.t === m.proj.f) spawnProj(F, m.proj.kind);
      if (m.rain && m.rain.includes(c0.t)) projs.push({ kind: "kawa", x: O.x + (Math.random() - .5) * 120, y: -30, vx: 0, vy: 6, g: .1, own: F, dmg: 5 * F.C.dmg, hits: 1, cd: 0, t: 0, r: 18 });
      if (m.spin && c0.t % 6 === 0 && c0.t > 8 && c0.t < 44) { fx.push({ k: "gas", x: F.x - F.face * 20, y: F.y - 60 * S, t: 0, life: 36 }); if (c0.t % 12 === 0) noise(.06, .05, 900); }
      if (!F.ground) { F.vy += m.grav != null ? m.grav : .55; F.x += F.vx; F.y += F.vy; if (F.y >= FLOOR) { F.y = FLOOR; F.vy = 0; F.vx = 0; F.ground = true; if (m.air || m.rise || m.spin) { F.st = "idle"; F.t = 0; F.cur = null; F.inv = 0; fx.push({ k: "dust", x: F.x, y: FLOOR, t: 0, life: 16 }); break; } } }
      m.hits.forEach((h, i) => { if (c0.done[i] || c0.t < h.a || c0.t > h.b || !hittable(O)) return; const hb = worldBox(F, h.box), hu = hurtBox(O);
        if (overlap(hb, hu)) { c0.done[i] = 1; c0.conn = true; applyHit(F, O, h, (Math.max(hb[0], hu[0]) + Math.min(hb[2], hu[2])) / 2, (Math.max(hb[1], hu[1]) + Math.min(hb[3], hu[3])) / 2, m.special); } });
      if (F.cur && m.trail) { const act = m.hits.some(h => c0.t >= h.a - 2 && c0.t <= h.b + 1) || (m.spin && c0.t > 8 && c0.t < 44); if (act) { const pz = poseOf(F), e = pz[m.trail]; F.trail.push({ x: F.x + F.face * e[0] * S * (m.spin ? Math.cos(c0.t * .5) : 1), y: F.y + e[1] * S, f: frame }); } }
      if (F.cur && c0.t >= m.dur) { F.st = F.ground ? "idle" : "jump"; F.t = 0; F.cur = null; F.inv = 0; }
      break; }
    default: {
      if (G.phase === "ko") { if (!F.koed) { F.st = "win"; F.t = 0; } break; }
      if (G.phase !== "fight") { F.st = "idle"; break; }
      const it = F.intent;
      if (it.jump && F.ground) { F.st = "jump"; F.t = 0; F.ground = false; F.vy = -11.4; F.vx = Math.sign(it.x) * 3.6; noise(.05, .03, 1200); break; }
      if (it.down) { if (F.st !== "crouch") F.t = 0; F.st = "crouch"; break; }
      if (it.x) { F.st = "walk"; const fwd = it.x === F.face; F.x += it.x * F.C.walk * (fwd ? 1 : .78); F.walkPh += .22 * (fwd ? 1 : -1); } else F.st = "idle";
    }
  }
  F.trail = F.trail.filter(p => frame - p.f < 8);
  if (F.ground && ["idle", "walk", "crouch", "block"].includes(F.st) && !O.koed && !F.koed) F.face = O.x >= F.x ? 1 : -1;
  F.x = Math.max(40, Math.min(760, F.x)); F.hpShow = F.hpShow > F.hp ? Math.max(F.hp, F.hpShow - (F.st === "hit" || F.st === "fall" ? 0 : .5)) : F.hp;
}
function pushApart() { if (P1.st === "fall" || P2.st === "fall" || P1.koed || P2.koed) return; const d = P2.x - P1.x, min = 54; if (Math.abs(d) < min && Math.abs(P1.y - P2.y) < 110) { const p = (min - Math.abs(d)) / 2 * (Math.sign(d) || 1); P1.x -= p; P2.x += p; if (P1.x < 40) { P2.x += 40 - P1.x; P1.x = 40; } if (P2.x > 760) { P1.x -= P2.x - 760; P2.x = 760; } if (P2.x < 40) { P1.x += 40 - P2.x; P2.x = 40; } if (P1.x > 760) { P2.x -= P1.x - 760; P1.x = 760; } } }
function playerInput() { const F = P1, d = numpad(F.face);
  if (!hist.length || hist[hist.length - 1].d !== d) hist.push({ d, f: frame }); while (hist.length > 24) hist.shift();
  const up = rawY < 0; F.intent.x = rawX; F.intent.down = rawY > 0; F.intent.jump = up && !prevUp; prevUp = up;
  if (buf && frame - buf.f <= 8) { const n = cmdFor(F, buf.b); if (n && canStart(F, n)) { startMove(F, n); buf = null; } else if (buf.b === "S" && F.meter < 100) { if (!F.superHint) { F.superHint = 1; ann = { txt: "Super: najpierw napełnij pasek!", t: 70, small: 1 }; } buf = null; } }
  else buf = null; }
function updateF() {
  frame++; modeT++; if (bubble) { bubble.t--; if (bubble.t <= 0) bubble = null; }
  for (const f of fx) f.t++; fx = fx.filter(f => f.t < f.life); if (ann) { ann.t--; if (ann.t <= 0) ann = null; } if (flash > 0) flash--;
  cam.z += (cam.tz - cam.z) * .12;
  if (mode === "vs" && modeT > 200) startMatch();
  if (mode !== "play" || paused) return;
  if (shake > 0) shake--;
  if (hitStop > 0) { hitStop--; return; }
  if (G.freeze > 0) { G.freeze--; if (G.freeze === 0) cam.tz = 1; return; }
  if (slow > 0) { slow--; if (slow % 3) return; }
  G.phaseT++;
  if (G.phase === "intro") { if (G.phaseT === 78) { ann = { txt: "WALCZ!", t: 50 }; playClip("Walcz!", "h"); } if (G.phaseT > 100) { G.phase = "fight"; if (G.round === 1) say(pick(P2.C.lines.taunt), 3, P2.C.voice); } }
  if (G.phase === "fight") { if (--G.timer <= 0) { G.phase = "ko"; G.phaseT = 0; playClip("Koniec czasu!", "h"); ann = { txt: "Koniec czasu!", t: 140 }; const lo = P1.hp >= P2.hp ? P2 : P1; G.wins[lo === P2 ? 0 : 1]++; lo.koed = 1; lo.st = "fall"; lo.ground = false; lo.vy = -4; lo.vx = 0; song = null; }
    if (frame % 700 === 350 && P2.st !== "atk") say(pick(P2.C.lines.taunt), 1, P2.C.voice); }
  if (G.phase === "fight") { playerInput(); if (!window.__noAI) aiThink(P2, P1); else P2.intent = { x: 0, down: false, jump: false }; } else { P1.intent = { x: 0, down: false, jump: false }; P2.intent = { x: 0, down: false, jump: false }; }
  physics(P1, P2); physics(P2, P1); pushApart(); updProjs();
  if (G.phase === "ko") { const L = P1.koed ? P1 : P2; cam.tx = L.x; cam.ty = 175; } else { cam.tx = (P1.x + P2.x) / 2; cam.ty = 145; }
  cam.x += (cam.tx - cam.x) * .1; cam.y += (cam.ty - cam.y) * .1;
  if (G.phase === "ko" && G.phaseT > 210) { cam.tz = 1;
    if (G.wins[0] >= 2) { const won = G.stage + 1 + G.loop * 3; if (won > bestF) { bestF = won; try { localStorage.setItem(SAVEF, bestF); } catch (e) { } } G.stage++;
      if (G.stage >= LADDER.length) { mode = "champ"; modeT = 0; playClip("Mistrz magazynu!", "h"); playSong("menu"); } else toVs(); }
    else if (G.wins[1] >= 2) { mode = "over"; modeT = 0; say(pick(SAYF.lose), 3); }
    else { G.round++; startRound(); playSong("kanal"); } }
}
// ---------- Pose berechnen
const smooth = k => k * k * (3 - 2 * k);
function lerpPose(a, b, k) { const o = {}; for (const key in a) { const A = a[key], B = b[key] != null ? b[key] : A; o[key] = Array.isArray(A) ? [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k] : A + (B - A) * k; } return o; }
function poseOf(F) {
  if (F.st === "atk" && F.cur) { const m = F.cur.m, base = m.base === "crouch" ? CROUCH : m.base === "air" ? AIRP : STAND, kf = m.kf, tt = F.cur.t;
    let i = 0; while (i < kf.length - 1 && kf[i + 1][0] <= tt) i++;
    const A = Object.assign({}, base, kf[i][1]); if (i >= kf.length - 1) return A; const B = Object.assign({}, base, kf[i + 1][1]);
    return lerpPose(A, B, smooth(Math.min(1, (tt - kf[i][0]) / Math.max(1, kf[i + 1][0] - kf[i][0])))); }
  if (F.st === "hit") return lerpPose(F.hitLow ? HITL : HITH, STAND, Math.max(0, 1 - F.stun / 10) * .6);
  if (F.st === "block") return F.crouchBlk ? CBLOCK : BLOCK;
  if (F.st === "fall" || F.st === "kd" || F.st === "ko") return FALLP;
  if (F.st === "rise") return lerpPose(CROUCH, STAND, Math.min(1, F.t / 18));
  if (F.st === "win") return lerpPose(STAND, WINP, Math.min(1, F.t / 20));
  if (F.st === "jump") { const k = Math.max(0, Math.min(1, (F.vy + 11) / 22)); return lerpPose(AIRP, Object.assign({}, AIRP, { fF: [26, -10], fB: [-20, -14] }), k); }
  if (F.st === "crouch") return F.t < 5 ? lerpPose(STAND, CROUCH, F.t / 5) : CROUCH;
  if (!idleLike(F)) return STAND;
  const p = Object.assign({}, STAND), b = Math.sin(frame * .14 + (F.C.id === "h" ? 0 : 2));
  p.h = [0, -55 + b * 1.6]; p.hF = [34, -111 + b * 2.2]; p.hB = [15, -104 + b * 1.8];
  if (F.st === "walk") { const ph = F.walkPh; p.fF = [24 + Math.sin(ph) * 12, -Math.max(0, Math.cos(ph)) * 9]; p.fB = [-27 - Math.sin(ph) * 12, -Math.max(0, -Math.cos(ph)) * 9]; p.h = [Math.sin(ph) * 2, -56 + Math.abs(Math.cos(ph)) * 2]; }
  return p;
}
function ik(sx, sy, tx, ty, l1, l2, bend) { let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const mx = l1 + l2 - .01; if (d > mx) { tx = sx + dx / d * mx; ty = sy + dy / d * mx; dx = tx - sx; dy = ty - sy; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + .5);
  const a = Math.atan2(dy, dx), al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), ja = a + bend * al; return [sx + Math.cos(ja) * l1, sy + Math.sin(ja) * l1, tx, ty]; }
function capsule(g, x0, y0, x1, y1, r0, r1, fill) { const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.arc(x0, y0, r0, a + PI / 2, a + PI * 1.5); g.arc(x1, y1, r1, a - PI / 2, a + PI / 2); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = OL; g.lineWidth = 2.4; g.stroke(); }
function shine(g, x0, y0, x1, y1, r) { const a = Math.atan2(y1 - y0, x1 - x0), nx = Math.cos(a - PI / 2) * r * .45, ny = Math.sin(a - PI / 2) * r * .45; g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = r * .45; g.lineCap = "round"; g.beginPath(); g.moveTo(x0 + nx + (x1 - x0) * .15, y0 + ny + (y1 - y0) * .15); g.lineTo(x1 + nx - (x1 - x0) * .15, y1 + ny - (y1 - y0) * .15); g.stroke(); }
function shade(col) { const n = parseInt(col.slice(1), 16), r = (n >> 16) * .82 | 0, gg = (n >> 8 & 255) * .82 | 0, b = (n & 255) * .82 | 0; return "rgb(" + r + "," + gg + "," + b + ")"; }
function drawFighter(g, F) {
  const C = F.C, S = C.S, p = poseOf(F), isH = C.id === "h";
  g.save(); g.translate(F.x, F.y);
  g.fillStyle = "rgba(0,0,0,.28)"; ell(g, 0, 2, 40 * S * Math.max(.4, 1 - (FLOOR - F.y) / 260), 7); g.fill();
  if (F.st === "hit" && F.stun > 0) g.translate((F.stun % 4 < 2 ? -1 : 1) * Math.min(3, F.stun * .3), 0);
  g.scale(S, S);
  if (F.st === "fall") g.rotate(-F.face * Math.min(1.2, F.t * .06));
  if (F.st === "kd" || F.st === "ko") { g.translate(-F.face * 14, -8); g.rotate(-F.face * PI / 2 * .98); g.translate(0, -10); }
  if (F.st === "rise") g.rotate(-F.face * (1 - Math.min(1, F.t / 18)) * .6);
  let sx = F.face; if (F.st === "atk" && F.cur.m.spin && F.cur.t > 8 && F.cur.t < 46) { const c2 = Math.cos(F.cur.t * .5); sx *= Math.sign(c2) * Math.max(.25, Math.abs(c2)); }
  g.scale(sx, 1); g.lineJoin = "round"; g.lineCap = "round";
  const [L1, L2] = C.L, [A1, A2] = C.A, T = C.T;
  const hx = p.h[0], hy = p.h[1], sxx = hx + Math.sin(p.l) * T, syy = hy - Math.cos(p.l) * T;
  const shF = [sxx + 4, syy + 3], shB = [sxx - 4, syy + 3];
  const arm = (sh, hand, front) => { const [ex, ey, wx, wy] = ik(sh[0], sh[1], hand[0], hand[1], A1, A2, 1); const sk = front ? C.skin[1] : C.skin[2];
    capsule(g, sh[0], sh[1], ex, ey, 6.6, 5.8, sk); capsule(g, ex, ey, wx, wy, 5.8, 5.4, sk); shine(g, ex, ey, wx, wy, 5.6);
    if (C.tattoo) { g.strokeStyle = "#1a5a6a"; g.lineWidth = 1.6; for (let i = 1; i < 4; i++) { const k = i / 4, x = ex + (wx - ex) * k, y = ey + (wy - ey) * k; g.beginPath(); g.arc(x, y, 3, 0, PI * 1.3); g.stroke(); } star5(g, (sh[0] + ex) / 2, (sh[1] + ey) / 2, 3.6, 1.6); g.fillStyle = "#e0202e"; g.fill(); }
    else capsule(g, sh[0], sh[1], sh[0] + (ex - sh[0]) * .55, sh[1] + (ey - sh[1]) * .55, 8, 7.2, front ? C.sleeve : shade(C.sleeve));
    ell(g, wx, wy, 8, 7.6); g.fillStyle = rgr(g, wx - 2, wy - 3, 1, wx, wy, 9, C.skin); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    g.strokeStyle = "rgba(90,40,20,.45)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(wx + 2, wy - 5); g.lineTo(wx + 3, wy + 4); g.stroke(); };
  const leg = (hp, foot, front) => { const [kx, ky, fx2, fy2] = ik(hp[0], hp[1], foot[0], foot[1], L1, L2, -1); const pc = front ? C.pants[0] : C.pants[1];
    capsule(g, hp[0], hp[1], kx, ky, 9.5, 7.8, pc); capsule(g, kx, ky, fx2, fy2, 7.8, 6.4, pc); if (front) shine(g, hp[0], hp[1], kx, ky, 9);
    const sa = Math.atan2(fy2 - ky, fx2 - kx) - PI / 2; g.save(); g.translate(fx2, fy2); g.rotate(sa * .75); ell(g, 6, -2, 12, 6); g.fillStyle = C.shoe; g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    if (C.stripe) { g.fillStyle = C.stripe; g.fillRect(-1, -4, 11, 2.6); } g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-5, 2, 22, 1.8); g.restore(); };
  arm(shB, p.hB, false); leg([hx - 5, hy], p.fB, false);
  g.save(); g.translate(hx, hy); g.rotate(p.l);
  const pw = C.pw, sw = C.sw, bl = C.belly;
  g.beginPath(); g.moveTo(-pw, 2); g.quadraticCurveTo(-pw - 3, -T * .5, -sw + 2, -T - 1); g.quadraticCurveTo(0, -T - 6, sw - 1, -T - 1); g.quadraticCurveTo(sw + bl, -T * .45, pw + 1, 2); g.closePath();
  g.fillStyle = lgr(g, -sw, 0, sw, 0, [shade(C.top[0]), C.top[0], C.top[1]]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.4; g.stroke();
  if (isH) { g.fillStyle = "#e0202e"; g.fillRect(-sw + 4, -T * .42, sw * 2 - 6, 4.5); g.save(); if (sx < 0) g.scale(-1, 1); g.font = "900 8.5px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("POLSKA", 1, -T * .62); g.restore(); }
  else if (C.id === "t") { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -T + 1); g.lineTo(1, -T + 10); g.lineTo(8, -T + 1); g.stroke(); }
  else if (C.id === "d") { g.fillStyle = "#ffcf3a"; g.beginPath(); g.moveTo(2, -T * .78); g.lineTo(-6, -T * .45); g.lineTo(0, -T * .47); g.lineTo(-4, -T * .18); g.lineTo(7, -T * .55); g.lineTo(1, -T * .53); g.closePath(); g.fill(); }
  else { heartPath(g, 2, -T * .6, 1.4); g.fillStyle = "#ff5a8a"; g.fill(); }
  rr(g, -pw - 1, -5, pw * 2 + 2, 9, 3); g.fillStyle = C.belt; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke();
  g.restore();
  leg([hx + 5, hy], p.fF, true);
  const nx = sxx + Math.sin(p.l) * 2, ny = syy - 2; capsule(g, sxx, syy + 4, nx, ny - 4, 6, 6, C.skin[1]);
  g.save(); g.translate(nx, ny); g.rotate(p.hd + p.l * .3); g.scale(1.08, 1.08); HEADS[C.id](g, F); g.restore();
  arm(shF, p.hF, true);
  g.restore();
}
function mouthOpen(F) { if (F.mouth > 0 || F.st === "hit" || F.st === "fall") return true; if (!bubble || bubble.t < 30) return false; return F.C.id === "h" ? bubble.who === "h" : bubble.who === F.C.voice && bubble.who !== "h"; }
function koEyes(g, F) { return F.st === "kd" || F.st === "ko"; }
function xEye(g, ex) { g.strokeStyle = OL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ex - 2, -20); g.lineTo(ex + 2, -16); g.moveTo(ex + 2, -20); g.lineTo(ex - 2, -16); g.stroke(); }
const HEADS = {
  h(g, F) { const ko = koEyes(g, F);
    ell(g, 2, -17, 15, 16.5); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffe2cc", "#f6c09c", "#d98f68"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    ell(g, -5, -27, 5, 2.4, -.4); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
    ell(g, -11, -16, 3.4, 4.6); g.fillStyle = "#f0b08a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke();
    for (const ex of [4.5, 13.2]) { if (ko) xEye(g, ex); else { ell(g, ex, -18.5, 1.6, 2); g.fillStyle = "#2a1d2a"; g.fill(); } }
    g.strokeStyle = "#111"; g.lineWidth = 2.3; for (const ex of [4.5, 13.2]) { rr(g, ex - 4.2, -22.2, 8.4, 7.2, 2); g.stroke(); } g.beginPath(); g.moveTo(8.7, -19.5); g.lineTo(9, -19.5); g.moveTo(.3, -19.5); g.lineTo(-9, -18); g.stroke();
    const angry = F.st === "atk"; g.strokeStyle = "#5a3a2a"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(1.5, -25); g.lineTo(7.5, angry ? -23.2 : -24.6); g.moveTo(10.5, angry ? -23.2 : -24.6); g.lineTo(16, -25.5); g.stroke();
    ell(g, 15.5, -13.5, 2.6, 2.2); g.fillStyle = "#e89a74"; g.fill();
    g.fillStyle = "rgba(90,70,60,.22)"; ell(g, 8, -6, 8, 4); g.fill();
    if (mouthOpen(F)) { ell(g, 9.5, -7.5, 3.8, 3.2); g.fillStyle = "#6a1020"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke(); } else { g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(6, -8); g.quadraticCurveTo(10, -6.5, 13.5, -8.5); g.stroke(); } },
  t(g, F) { const ko = koEyes(g, F), hair = lgr(g, 0, -36, 0, -4, ["#fff2a8", "#f2d060", "#c8a030"]);
    const sw = Math.sin(frame * .15) * 2 + (F.ground ? 0 : -5) - (F.st === "atk" ? 6 : 0);
    for (let i = 0; i < 7; i++) { const bx = -14 - i * 2.6 + sw * i * .2, by = -16 + i * 6; ell(g, bx, by, 5.2 - i * .35, 4.3); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = "rgba(160,120,30,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(bx - 3, by - 1); g.lineTo(bx + 2, by + 2); g.stroke(); }
    ell(g, -32 + sw * 1.2, 26, 3, 2.4); g.fillStyle = "#e0202e"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
    ell(g, 2, -17, 16, 17); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffeee2", "#f6cfae", "#e0a888"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(-18, -31, 0, -35); g.quadraticCurveTo(16, -36, 18, -22); g.quadraticCurveTo(10, -27, 2, -26); g.quadraticCurveTo(-4, -22, -7, -12); g.closePath(); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
    g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -31); g.quadraticCurveTo(3, -34, 10, -30); g.stroke();
    for (const ex of [5, 12.5]) { if (ko) xEye(g, ex); else { ell(g, ex, -18, 2.1, 2.5); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .7, -18, 1.3, 1.7); g.fillStyle = "#2a5a9a"; g.fill(); } }
    g.strokeStyle = "#a07818"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(1.5, -25); g.lineTo(8, -22); g.moveTo(10, -22); g.lineTo(16, -25); g.stroke();
    g.fillStyle = "rgba(255,110,130,.45)"; ell(g, 14.5, -11, 3, 2); g.fill(); ell(g, 2, -11, 3, 2); g.fill();
    ell(g, -9.5, -14, 1.7, 1.7); g.fillStyle = "#ffcf3a"; g.fill();
    if (mouthOpen(F)) { ell(g, 10, -6.5, 4.6, 4.2); g.fillStyle = "#7a1020"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke(); ell(g, 10, -4.3, 2.5, 1.2); g.fillStyle = "#e05a6a"; g.fill(); }
    else { g.strokeStyle = OL; g.lineWidth = 1.7; g.beginPath(); g.moveTo(6.5, -6.5); g.quadraticCurveTo(10, -8, 13.5, -6.5); g.stroke(); } },
  d(g, F) { const ko = koEyes(g, F);
    ell(g, 2, -17, 15, 16.5); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffe0c8", "#f2bf98", "#d8946a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    ell(g, -11, -16, 3.2, 4.4); g.fillStyle = "#e8a880"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke();
    const hair = lgr(g, 0, -50, 0, -26, ["#fff4b0", "#f2d050", "#c89a20"]);
    g.beginPath(); g.moveTo(-12, -26); g.quadraticCurveTo(-12, -44, -4, -48); g.lineTo(2, -46); g.quadraticCurveTo(8, -48, 14, -52); g.lineTo(26, -50); g.lineTo(16, -42); g.quadraticCurveTo(14, -36, 10, -31); g.quadraticCurveTo(0, -34, -12, -26); g.closePath(); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
    g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, -40); g.quadraticCurveTo(4, -46, 16, -48); g.stroke();
    g.fillStyle = "rgba(90,70,40,.28)"; ell(g, -4, -27, 9, 3); g.fill();
    for (const ex of [5, 12.5]) { if (ko) xEye(g, ex); else { ell(g, ex, -18, 1.9, 2.3); g.fillStyle = "#fff"; g.fill(); ell(g, ex + .6, -18, 1.2, 1.6); g.fillStyle = "#3a6a2a"; g.fill(); } }
    g.strokeStyle = "#a07818"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(1, -23); g.lineTo(8, -21.5); g.moveTo(10, -21.5); g.lineTo(16.5, -23.5); g.stroke();
    g.fillStyle = "rgba(120,90,60,.35)"; ell(g, 9, -6, 8.5, 4.4); g.fill();
    if (mouthOpen(F)) { ell(g, 10, -7, 4.2, 3.4); g.fillStyle = "#6a1020"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke(); g.fillStyle = "#fff"; g.fillRect(7, -9.6, 6, 1.6); }
    else { g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.moveTo(5.5, -7); g.lineTo(14, -8.5); g.stroke(); } },
  s(g, F) { const ko = koEyes(g, F), hair = lgr(g, 0, -36, 0, -4, ["#8a5a32", "#6a3e1e", "#4a2a14"]);
    const sw = Math.sin(frame * .15) * 2 - (F.st === "atk" ? 5 : 0);
    g.beginPath(); g.moveTo(-12, -28); g.quadraticCurveTo(-24 + sw, -14, -20 + sw, 4); g.quadraticCurveTo(-16, 0, -10, -16); g.closePath(); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke();
    ell(g, 2, -17, 15, 16.5); g.fillStyle = rgr(g, -3, -24, 2, 2, -17, 18, ["#ffe6d4", "#f6cfae", "#e0a888"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.moveTo(-14, -10); g.quadraticCurveTo(-17, -32, 2, -35); g.quadraticCurveTo(17, -35, 18, -20); g.quadraticCurveTo(11, -28, 4, -27); g.quadraticCurveTo(-4, -22, -8, -12); g.closePath(); g.fillStyle = hair; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
    rr(g, -12, -32, 4, 4, 1.2); g.fillStyle = "#e0202e"; g.fill();
    for (const ex of [5, 12.5]) { if (ko) xEye(g, ex); else { ell(g, ex, -18, 1.9, 2.4); g.fillStyle = "#3a2a1a"; g.fill(); ell(g, ex - .4, -18.8, .6, .7); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex - 2.4, -20.6); g.lineTo(ex - 3.2, -21.6); g.stroke(); } }
    g.strokeStyle = "#4a2a14"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(2, -24); g.lineTo(8, -23); g.moveTo(10, -23); g.lineTo(16, -24.5); g.stroke();
    g.fillStyle = "rgba(255,120,140,.45)"; ell(g, 14, -11, 2.8, 1.8); g.fill();
    ell(g, -9, -14, 1.5, 1.5); g.fillStyle = "#ffcf3a"; g.fill();
    if (mouthOpen(F)) { ell(g, 10, -7, 3.6, 3.2); g.fillStyle = "#8a1030"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke(); } else { ell(g, 10, -7.5, 3.2, 1.3); g.fillStyle = "#c8204a"; g.fill(); } },
};
// ---------- Bühne
const bgC = {};
function makeBgF(id) { if (bgC[id]) return bgC[id]; const C = CH[id] || CH.t, cc = mkC(W * D, 290 * D), g = cc.getContext("2d"); g.scale(D, D);
  const sky = id === "d" ? ["#7ab0ff", "#b8d8ff", "#e8f2ff"] : id === "s" ? ["#3a2a6a", "#c86aa8", "#ffb08a"] : ["#ff9a5a", "#ffcf8a", "#ffe8c0"];
  g.fillStyle = lgr(g, 0, 0, 0, 290, sky); g.fillRect(0, 0, W, 290);
  if (id === "d") {
    g.fillStyle = "#e8dcc8"; g.fillRect(0, 94, W, 190); g.fillStyle = "#c8b898"; for (let x = 0; x < W; x += 40) g.fillRect(x, 94, 2, 190);
    for (const x of [90, 650]) { rr(g, x, 120, 70, 150, 6); g.fillStyle = "#e0202e"; g.fill(); g.strokeStyle = OL; g.lineWidth = 3; g.stroke(); rr(g, x + 8, 132, 54, 70, 4); g.fillStyle = "#2a3a5a"; g.fill(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { rr(g, x + 12 + i * 17, 136 + j * 22, 12, 16, 2); g.fillStyle = ["#ffcf3a", "#7ad04a", "#5ac8ff"][(i + j) % 3]; g.fill(); } }
    g.beginPath(); g.arc(400, 140, 28, 0, 7); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = OL; g.lineWidth = 4; g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(400, 140); g.lineTo(400, 122); g.moveTo(400, 140); g.lineTo(414, 146); g.stroke();
    for (const x of [250, 480]) { rr(g, x, 210, 70, 10, 3); g.fillStyle = "#8a5a32"; g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.fillStyle = "#6a3e1e"; g.fillRect(x + 6, 220, 5, 46); g.fillRect(x + 59, 220, 5, 46); g.save(); g.translate(x + 35, 204); g.scale(2, 2); drawCup(g, 0, 0, 0); g.restore(); }
  } else {
    for (let i = 0; i < 8; i++) { const x = i * 110 - 20; rr(g, x, 100, 96, 190, 4); g.fillStyle = id === "s" ? (i % 2 ? "#4a4a6a" : "#3a3a5a") : (i % 2 ? "#6a7a9a" : "#5a6a8a"); g.fill(); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; g.stroke();
      for (let s = 0; s < 4; s++) { g.fillStyle = "#2a3a5a"; g.fillRect(x + 4, 138 + s * 38, 88, 5); for (let b = 0; b < 3; b++) { rr(g, x + 8 + b * 28, 114 + s * 38, 22, 22, 2); g.fillStyle = ["#d8a868", "#c89858", "#e8b878"][(i + s + b) % 3]; g.fill(); g.strokeStyle = "rgba(90,60,20,.6)"; g.lineWidth = 1; g.stroke(); } } }
    g.fillStyle = id === "s" ? "rgba(80,40,120,.25)" : "rgba(255,210,150,.3)"; g.fillRect(0, 96, W, 190);
    if (id === "s") for (let i = 0; i < 3; i++) { g.fillStyle = "rgba(255,240,180,.18)"; g.beginPath(); g.moveTo(150 + i * 250, 96); g.lineTo(100 + i * 250, 280); g.lineTo(220 + i * 250, 280); g.closePath(); g.fill(); }
  }
  g.fillStyle = "#e0202e"; g.fillRect(0, 74, W, 20); g.fillStyle = "#fff"; g.font = "900 14px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 4; i++) g.fillText((C.stage || "MAGAZYN") + "  •  HUBERT & CO", 110 + i * 260, 85);
  g.fillStyle = lgr(g, 0, FLOOR - 6, 0, 290, ["#9a9aa8", "#6a6a78"]); g.fillRect(0, FLOOR - 6, W, 30);
  g.fillStyle = "#ffcf3a"; for (let x = 0; x < W; x += 60) { g.save(); g.translate(x, FLOOR - 2); g.transform(1, 0, -.6, 1, 0, 0); g.fillRect(0, 0, 30, 6); g.restore(); }
  return (bgC[id] = cc); }
function txtF(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pillF(x, y, w, h, r, fill, stroke = OL, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
function drawProj(p) { c.save(); c.translate(p.x, p.y); const dir = Math.sign(p.vx) || 1;
  if (p.kind === "pierog" || p.kind === "megapierog") { const s = p.big ? 6 : 3; c.globalAlpha = .5; c.fillStyle = p.big ? "#ffe45a" : "#fff"; ell(c, 0, 0, s * 9, s * 6); c.fill();
    for (let i = 1; i < 6; i++) { c.globalAlpha = .35 - i * .05; ell(c, -dir * i * s * 4, 0, s * (7 - i), s * (5 - i * .7)); c.fill(); } c.globalAlpha = 1; drawPierog(c, 0, s * 1.5, s, p.t * .3); }
  else if (p.kind === "krzyk" || p.kind === "megakrzyk") { const big = p.big ? 2.2 : 1; c.lineCap = "round";
    for (let i = 0; i < 4; i++) { const r = (12 + i * 9 + (p.t % 9)) * big; c.strokeStyle = p.big ? "#ff3a6a" : "#ff8ab8"; c.lineWidth = (6 - i) * (p.big ? 1.4 : 1); c.globalAlpha = 1 - i * .2; c.beginPath(); c.arc(-dir * 22 * big, 0, r, dir > 0 ? -.8 : PI - .8, dir > 0 ? .8 : PI + .8); c.stroke(); }
    c.globalAlpha = 1; txtF(p.big ? "HUBERT!!!" : "HUBERT!", dir * 6, -2, p.big ? 22 : 13, "#fff", "center", "#c8205a"); }
  else if (p.kind === "karton") { c.scale(2.4, 2.4); drawBox(c, 0, 0, p.t * .15 * dir); }
  else if (p.kind === "kawa") { c.scale(2.2, 2.2); drawCup(c, 0, 0, p.t * .2 * dir); }
  c.restore(); }
function drawFx(f) { const k = f.t / f.life;
  if (f.k === "hit" || f.k === "blk") { c.save(); c.translate(f.x, f.y); c.globalAlpha = 1 - k; const r = (f.big ? 34 : 22) * (.5 + k * .8);
    c.strokeStyle = f.k === "blk" ? "#bfe6ff" : "#fff"; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + f.x; c.beginPath(); c.moveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); c.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); c.stroke(); }
    c.fillStyle = f.k === "blk" ? "#8ad0ff" : "#ffe45a"; star5(c, 0, 0, r, r * .45, f.t * .1); c.fill(); c.strokeStyle = f.k === "blk" ? "#2a6aca" : "#ff5a2a"; c.lineWidth = 3; c.stroke(); c.restore();
    if (f.big && f.t < 12 && f.w) txtF(f.w, f.x, f.y - 40, 24, "#ffe45a", "center", "#c8202a"); }
  else if (f.k === "gas") { const r = 12 + k * 28; c.fillStyle = "rgba(140,200,70," + (.5 * (1 - k)) + ")"; ell(c, f.x, f.y - k * 18, r, r * .8); c.fill(); }
  else if (f.k === "dust") { c.fillStyle = "rgba(220,210,190," + (.6 * (1 - k)) + ")"; for (const s of [-1, 1]) { ell(c, f.x + s * (10 + k * (f.big ? 50 : 26)), f.y - 6 - k * 8, (f.big ? 16 : 9) * (1 - k * .4), (f.big ? 9 : 5)); c.fill(); } } }
function drawTrail(F) { if (F.trail.length < 2) return; c.save(); c.lineCap = "round"; c.lineJoin = "round";
  for (let i = 1; i < F.trail.length; i++) { const a = F.trail[i - 1], b = F.trail[i], k = i / F.trail.length; c.strokeStyle = F.C.id === "h" ? "rgba(255,240,150," + k * .7 + ")" : "rgba(255,170,220," + k * .7 + ")"; c.lineWidth = 6 + k * 14; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
  c.restore(); }
function hud() {
  const bar = (x, F, dir, wins) => { pillF(x, 10, 320, 26, 9, "#2a1020", OL, 3); c.save(); c.beginPath(); c.roundRect(x + 4, 14, 312, 18, 6); c.clip();
      const w = 312 * F.hp / 100, ws = 312 * F.hpShow / 100; c.fillStyle = "#e0202e"; c.fillRect(dir > 0 ? x + 316 - ws : x + 4, 14, ws, 18);
      c.fillStyle = F.hp > 30 ? lgr(c, 0, 14, 0, 32, ["#fff3a0", "#ffc82a", "#e8a010"]) : lgr(c, 0, 14, 0, 32, ["#ffb0a0", "#ff5a3a"]); c.fillRect(dir > 0 ? x + 316 - w : x + 4, 14, w, 18);
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x + 4, 15, 312, 4); c.restore();
      txtF(F.C.name, dir > 0 ? x + 6 : x + 314, 48, 17, "#fff", dir > 0 ? "left" : "right");
      for (let i = 0; i < 2; i++) { const cx2 = dir > 0 ? x + 310 - i * 20 : x + 10 + i * 20; star5(c, cx2, 48, 8, 3.6); c.fillStyle = i < wins ? "#ffe45a" : "rgba(0,0,0,.4)"; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.8; c.stroke(); } };
  bar(14, P1, 1, G.wins[0]); bar(466, P2, -1, G.wins[1]);
  pillF(366, 6, 68, 46, 14, "#fff", OL, 3); txtF(String(Math.max(0, Math.ceil(G.timer / 60))), 400, 30, 28, OL, "center", null);
  const sb = (x, F, dir) => { pillF(x, 262, 190, 16, 8, "rgba(20,10,30,.75)", OL, 2); const w = 182 * F.meter / 100; c.fillStyle = F.meter >= 100 ? (frame % 16 < 8 ? "#fff" : "#7ad0ff") : lgr(c, x, 0, x + 190, 0, ["#3a8aff", "#7ad0ff"]); if (w > 1) { c.beginPath(); c.roundRect(dir > 0 ? x + 4 : x + 186 - w, 266, w, 8, 4); c.fill(); }
    txtF(F.meter >= 100 ? "SUPER!" : "SUPER", dir > 0 ? x + 196 : x - 6, 270, 12, F.meter >= 100 ? "#ffe45a" : "#fff", dir > 0 ? "left" : "right"); };
  sb(14, P1, 1); sb(596, P2, -1);
  for (const [F, x] of [[P1, 110], [P2, 690]]) if (F.comboShow > 0 && F.combo >= 2) txtF(F.combo + " CIOSY!", x, 100, 26 + Math.min(10, F.combo * 2), "#ffe45a", "center", "#c8202a");
}
function toScreen(x, y) { return [(x - cam.x) * cam.z + 400, (y - cam.y) * cam.z + 145]; }
function drawBubbleF() { if (!bubble) return; const F = bubble.who === "h" ? P1 : P2; if (!F) return; const s = toScreen(F.x, F.y - 190 * F.C.S);
  c.font = "900 13px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 16, x = Math.max(4, Math.min(W - tw - 4, s[0] - tw / 2)), y = Math.max(84, s[1]);
  pillF(x, y - 22, tw, 21, 10, "#fff", OL, 2); c.fillStyle = /kurw|pierdol|HUBERT/i.test(bubble.txt) ? "#e0202e" : OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, x + tw / 2, y - 11.5); }
function controls() {
  c.fillStyle = lgr(c, 0, 290, 0, H, ["#e0202e", "#a8141e"]); c.fillRect(0, 290, W, H - 290); c.fillStyle = "#fff"; c.fillRect(0, 290, W, 4);
  if (stick) { c.globalAlpha = .5; c.beginPath(); c.arc(stick.x0, stick.y0, 46, 0, 7); c.fillStyle = "#fff"; c.fill(); c.globalAlpha = 1;
    const cur = (rawX || rawY) ? Math.atan2(rawY, rawX) : null;
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI, on = cur !== null && Math.abs(Math.atan2(Math.sin(cur - a), Math.cos(cur - a))) < .1; c.beginPath(); c.arc(stick.x0 + Math.cos(a) * 34, stick.y0 + Math.sin(a) * 34, 4.5, 0, 7); c.fillStyle = on ? "#ffe45a" : "rgba(0,0,0,.3)"; c.fill(); }
    const kx = Math.max(-40, Math.min(40, stick.x - stick.x0)), ky = Math.max(-40, Math.min(40, stick.y - stick.y0)); c.beginPath(); c.arc(stick.x0 + kx, stick.y0 + ky, 20, 0, 7); c.fillStyle = "#ffe45a"; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke(); }
  else { txtF("👆 Lewa strona: palcem ← → ↑ ↓", 190, 314, 14, "#fff", "center", "#7a0a14"); txtF("↓↘→ + Cios = Pierogi   →↓↘ + Cios = Polska-hak", 190, 336, 12, "#ffe45a", "center", "#7a0a14"); txtF("↓↙← + Kopniak = Pupsko-tornado", 190, 355, 12, "#ffe45a", "center", "#7a0a14"); }
  for (const k in BT) { const [x, y, r, ic, lb] = BT[k], on = Object.values(btnHeld).includes(k);
    if (!on) { c.beginPath(); c.arc(x, y + 4, r, 0, 7); c.fillStyle = "rgba(0,0,0,.35)"; c.fill(); }
    const ready = k === "S" && P1 && P1.meter >= 100;
    c.beginPath(); c.arc(x, y + (on ? 3 : 0), r, 0, 7); c.fillStyle = lgr(c, 0, y - r, 0, y + r, on ? ["#fff3a0", "#ffc83a"] : k === "S" ? (ready ? ["#d8ff9a", "#6ac83a"] : ["#c8c8d8", "#8a8a9a"]) : ["#ffffff", "#e0d8e8"]); c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke();
    if (k === "S" && P1 && P1.meter > 0) { c.strokeStyle = "#ffe45a"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r - 4, -PI / 2, -PI / 2 + PI * 2 * P1.meter / 100); c.stroke(); }
    txtF(ic, x, y - 7 + (on ? 3 : 0), 20, OL, "center", null); txtF(lb, x, y + 15 + (on ? 3 : 0), 11, OL, "center", null); }
  pillF(PAUSEB[0], PAUSEB[1], PAUSEB[2], PAUSEB[3], 12, "rgba(255,255,255,.9)", OL, 2.5); txtF("II", 400, 329, 16, OL, "center", null);
}
function drawArena() { const bg = makeBgF(P2.C.id); const sx = shake ? (Math.random() - .5) * shake : 0, sy = shake ? (Math.random() - .5) * shake * .5 : 0;
  const z = cam.z; cam.x = Math.max(400 / z, Math.min(800 - 400 / z, cam.x)); cam.y = Math.max(145 / z, Math.min(290 - 145 / z, cam.y));
  c.save(); c.beginPath(); c.rect(0, 0, W, 290); c.clip(); c.translate(400 + sx, 145 + sy); c.scale(z, z); c.translate(-cam.x, -cam.y);
  c.drawImage(bg, 0, 0, W, 290);
  if (flash > 0) { c.fillStyle = "rgba(10,0,30," + Math.min(.6, flash / 40) + ")"; c.fillRect(0, 0, W, 290); const F = G.freezeBy; if (F) { c.save(); c.translate(F.x, F.y - 90); c.rotate(frame * .05); for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.fillStyle = i % 2 ? "rgba(255,230,90,.35)" : "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(400, -40); c.lineTo(400, 40); c.closePath(); c.fill(); } c.restore(); } }
  const order = P1.st === "atk" ? [P2, P1] : [P1, P2]; for (const F of order) { drawTrail(F); drawFighter(c, F); }
  for (const p of projs) drawProj(p); for (const f of fx) drawFx(f);
  c.restore(); }
function drawPlayF() {
  drawArena(); hud(); drawBubbleF();
  if (ann) { const s = 1 + Math.max(0, (ann.t - 40) / 60) * .35; c.save(); c.translate(400, ann.small ? 120 : 150); c.scale(s, s); txtF(ann.txt, 0, 0, ann.small ? 30 : ann.txt === "K.O.!" ? 90 : 54, "#ffe45a", "center", "#a8141e"); c.restore(); }
  controls();
  if (paused) { c.fillStyle = "rgba(20,12,20,.85)"; c.fillRect(0, 0, W, H); txtF("Pauza", 400, 60, 40); ["▶ Dalej", "↺ Od nowa", "⬅ Menu gry"].forEach((l, i) => { pillF(290, 110 + i * 52, 220, 44, 22, "#fff"); txtF(l, 400, 132 + i * 52, 19, OL, "center", null); });
    ["Ruchy Huberta:", "Cios, Cios, Cios = kombo  •  Cios, Cios, Kopniak = wyrzut w górę", "↓↘→ + Cios = Pierogi  •  →↓↘ + Cios = Polska-hak", "↓↙← + Kopniak = Pupsko-tornado  •  pełny pasek + Super"].forEach((l, i) => txtF(l, 400, 282 + i * 22, i ? 13 : 15, i ? "#fff" : "#ffe45a")); }
}
function portrait(id, x, y, s, flip, st) { const F = mkF(id, 0, 1); F.st = st || "idle"; F.t = 40; F.y = 0; c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); drawFighter(c, F); c.restore(); }
function drawTitleF() {
  c.drawImage(makeBgF("t"), 0, 0, W, 290); c.fillStyle = "#a8141e"; c.fillRect(0, 290, W, 80); c.fillStyle = "rgba(20,12,20,.45)"; c.fillRect(0, 0, W, 290);
  portrait("h", 140, 282, 1.05); portrait("t", 545, 282, .78, true); portrait("d", 630, 282, .78, true); portrait("s", 715, 282, .78, true);
  txtF("HUBERT", 380, 50, 58, "#fff", "center", "#a8141e"); txtF("FIGHTER", 380, 100, 44, "#ffe45a", "center", "#a8141e");
  txtF("Tini • Dino • Sandra", 380, 140, 18); txtF("Rekord: " + bestF + " wygranych walk", 380, 164, 14);
  if (frame % 70 < 50) txtF("Dotknij, aby walczyć!", 400, 322, 22, "#fff");
  txtF("↓↘→ + Cios = Pierogi • →↓↘ + Cios = Polska-hak • ↓↙← + Kopniak = Pupsko", 400, 352, 12, "#ffe45a", "center", "#7a0a14");
  pillF(12, 8, 110, 40, 20, "#fff"); txtF("⬅ Menu", 67, 29, 17, OL, "center", null);
}
function drawVs() { const id = LADDER[G.stage], C = CH[id]; c.drawImage(makeBgF(id), 0, 0, W, 290); c.fillStyle = "#a8141e"; c.fillRect(0, 290, W, 80);
  const k = smooth(Math.min(1, modeT / 25)); c.fillStyle = "rgba(224,32,46,.85)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(360 * k + 40, 0); c.lineTo(300 * k, 290); c.lineTo(0, 290); c.fill();
  c.fillStyle = "rgba(40,20,80,.85)"; c.beginPath(); c.moveTo(800, 0); c.lineTo(800 - 400 * k, 0); c.lineTo(800 - 360 * k + 20, 290); c.lineTo(800, 290); c.fill();
  portrait("h", -80 + 260 * k, 285, 1.3); portrait(id, 880 - 260 * k, 285, 1.3, true);
  txtF("HUBERT", 150, 40, 34, "#fff"); txtF(C.name, 650, 40, 34, "#ff8ab8"); const s = 1 + Math.max(0, 1 - modeT / 20) * 2; c.save(); c.translate(400, 150); c.scale(s, s); txtF("VS", 0, 0, 80, "#ffe45a", "center", "#a8141e"); c.restore();
  drawBubbleVs(id);
  txtF("Walka " + (G.stage + 1) + " z 3" + (G.loop ? "  •  Poziom mistrza " + (G.loop + 1) : ""), 400, 320, 18); if (modeT > 30 && frame % 60 < 40) txtF("Dotknij, aby zacząć", 400, 350, 14, "#ffe45a");
}
function drawBubbleVs(id) { if (!bubble) return; const right = bubble.who !== "h"; const x0 = right ? 600 : 200; c.font = "900 15px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 18; pillF(x0 - tw / 2, 70, tw, 26, 12, "#fff", OL, 2); c.fillStyle = OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, x0, 83); }
function drawEnd(over) { c.drawImage(makeBgF(over ? LADDER[G.stage] : "s"), 0, 0, W, 290); c.fillStyle = "#a8141e"; c.fillRect(0, 290, W, 80); c.fillStyle = "rgba(20,12,20,.45)"; c.fillRect(0, 0, W, 290);
  if (over) { portrait(LADDER[G.stage], 400, 282, 1.15, true, "win"); txtF(CH[LADDER[G.stage]].name + " WYGRYWA!", 400, 56, 44, "#ff8ab8", "center", "#a8141e"); if (frame % 70 < 50) txtF("Dotknij: jeszcze raz", 400, 330, 20); }
  else { for (let i = 0; i < 12; i++) { const x = (i * 77 + frame * 2) % 820 - 10, y = (i * 53 + frame * (1 + i % 3)) % 290; drawPierog(c, x, y, 1.6, frame * .1 + i); }
    portrait("h", 400, 282, 1.25, false, "win"); txtF("MISTRZ MAGAZYNU!", 400, 50, 48, "#ffe45a", "center", "#a8141e"); txtF("Hubert pokonał Tini, Dino i Sandrę!", 400, 92, 18); if (modeT > 60 && frame % 70 < 50) txtF("Dotknij: jeszcze trudniej!", 400, 330, 20); }
  pillF(12, 8, 110, 40, 20, "#fff"); txtF("⬅ Menu", 67, 29, 17, OL, "center", null); }
function renderF() { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
  if (mode === "title") drawTitleF(); else if (mode === "vs") drawVs(); else if (mode === "over") drawEnd(true); else if (mode === "champ") drawEnd(false); else drawPlayF(); }
let lastF = performance.now(), accF = 0;
function loopF(now) { accF += Math.min(100, now - lastF); lastF = now; while (accF >= 1000 / 60) { updateF(); accF -= 1000 / 60; } musicTick(); renderF(); requestAnimationFrame(loopF); }
requestAnimationFrame(loopF);
window.__f = { get G() { return G; }, get P1() { return P1; }, get P2() { return P2; }, get mode() { return mode; }, startMove, setRaw(x, y) { rawX = x; rawY = y; }, press(b) { buf = { b, f: frame }; }, hist, CH };
