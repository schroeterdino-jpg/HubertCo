// ================= Hubert Kart =================
const SAVEK = "hubert-kart";
let opt = { tilt: false, inv: false, diff: 1, best: 0 }; try { Object.assign(opt, JSON.parse(localStorage.getItem(SAVEK)) || {}); } catch (e) { }
const saveOpt = () => { try { localStorage.setItem(SAVEK, JSON.stringify(opt)); } catch (e) { } };
const PI = Math.PI, TAU = PI * 2, HOR = 95, GH = WH - HOR, FOC = 330, TS = 2048, RW = 800, RH = 195;
let frame = 0, mode = "title", paused = false, modeT = 0;
const SAYK = {
  start: ["Dawaj, dawaj!", "No to jedziemy!", "Polska gurom!"], boost: ["Turbo!", "Jazda!", "Szybciej!"], hit: ["Kurwa!", "Ja pierdolę!", "Kurwa mać!", "Auć!"],
  item: ["Masz pieroga!", "Łap!", "Kiełbasa!", "Pączek!"], over: ["Mam cię!", "Do widzenia!", "Pa pa!"], win: ["Polska gurom!", "Mistrz kierownicy!"], lose: ["Ja pierdolę...", "Następnym razem!"],
  last: ["Ostatnia runda!"], wrong: ["Zły kierunek!"], fall: ["Jezus Maria!", "O matko!"],
};
// ---------- Fahrer
const CH = {
  h: { id: "h", name: "HUBERT", voice: "h", kart: ["#ffffff", "#e0202e"], shirt: "#ffffff", sp: 1, ac: 1, hd: 1, skin: "#f6c09c", hair: null, glasses: 1, back: "HUBERT" },
  t: { id: "t", name: "TINI", voice: "s", kart: ["#ff7ab0", "#c8326a"], shirt: "#e04a82", sp: 1.03, ac: .94, hd: .96, skin: "#f6cfae", hair: "#f2d060", braid: 1, back: "TINI",
    lines: { hit: /*s*/["Auć!", "Hubert!!!"], over: /*s*/["Z drogi, Hubert!", "HUBERT!"], win: /*s*/["I co, Hubert?!"] } },
  s: { id: "s", name: "SANDRA", voice: "s", kart: ["#5a5a72", "#2a2a3a"], shirt: "#4a4a5a", sp: .98, ac: 1.08, hd: 1.04, skin: "#f6cfae", hair: "#6a3e1e", pony: 1, tattoo: 1, back: "SANDRA",
    lines: { hit: /*s*/["Hej!", "Auć!"], over: /*s*/["Pa pa, Hubert!", "Kawa leci!"], win: /*s*/["Za wolno, Hubert!"] } },
  m: { id: "m", name: "MARIO W.", voice: "d", kart: ["#9ad0ff", "#3a7ad0"], shirt: "#bfe4ff", sp: 1, ac: 1.02, hd: 1.06, skin: "#f2c4a0", hair: "#5a4030", glasses: 1, milk: 1, back: "MILK",
    lines: { hit: /*d*/["Hey!", "Meine Brille!"], over: /*d*/["Tschüss, Hubert!", "Milch macht schnell!"], win: /*d*/["We love Milk!"] } },
  d: { id: "d", name: "DINO", voice: "d", kart: ["#3a3a48", "#ffcf3a"], shirt: "#2a2a36", sp: 1.05, ac: .95, hd: .97, skin: "#f2bf98", hair: "#f2d050", mohawk: 1, back: "DINO",
    lines: { hit: /*d*/["Aua!", "Meine Frisur!"], over: /*d*/["Pause ist vorbei!", "Schneller, Hubert!"], win: /*d*/["Ab an die Arbeit!"] } },
  b: { id: "b", name: "KRÓL BÓBR", voice: "h", kart: ["#b8743a", "#ffd23a"], shirt: "#8a5a2a", sp: 1.02, ac: .96, hd: .98, skin: "#a8683a", beaver: 1, back: "BÓBR",
    lines: { hit: ["Bóbr kurwa!"], over: ["BÓBR KURWA!"], win: ["Bóbr gurom!"] } },
};
const ROSTER = ["h", "t", "s", "m", "d", "b"];
// ---------- Strecken
const TRACKS = [
  { name: "Łąka Pierogów", song: "wiese", th: "laka", w: 60, off: 34, out: "wall", pts: [[320, 1750], [300, 1000], [420, 500], [780, 330], [1150, 400], [1250, 700], [1080, 950], [1100, 1200], [1400, 1250], [1600, 1000], [1600, 600], [1750, 350], [1900, 550], [1880, 1300], [1700, 1750], [1200, 1870], [700, 1850], [420, 1880]],
    boxes: [.12, .42, .72], pads: [[.3, 0], [.58, -.3], [.86, .3]], ramps: [], coins: [[.2, 0], [.5, .4], [.65, -.4], [.93, 0]] },
  { name: "Magazyn", song: "kanal", th: "mag", w: 58, off: 14, out: "wall", pts: [[300, 1750], [300, 300], [700, 300], [700, 900], [1000, 900], [1000, 300], [1750, 300], [1750, 1000], [1300, 1000], [1300, 1350], [1750, 1350], [1750, 1750]],
    boxes: [.1, .37, .63, .88], pads: [[.22, 0], [.5, .35], [.76, -.35]], ramps: [], coins: [[.15, -.4], [.3, .4], [.45, 0], [.7, 0], [.95, .4]] },
  { name: "Kanał Kiełbasy", song: "damm", th: "kanal", w: 60, off: 24, out: "water", pts: [[400, 1700], [350, 1100], [600, 800], [500, 450], [850, 280], [1200, 450], [1150, 800], [1500, 950], [1800, 700], [1850, 1200], [1550, 1500], [1200, 1350], [900, 1650], [650, 1850]],
    boxes: [.14, .44, .74], pads: [[.3, 0], [.62, 0]], ramps: [.53, .9], coins: [[.22, .4], [.38, -.4], [.8, 0]] },
  { name: "Zamek Bobra", song: "damm", th: "zamek", w: 58, off: 22, out: "water", night: 1, pts: [[300, 1800], [250, 1200], [500, 1000], [300, 750], [350, 350], [750, 250], [900, 600], [1150, 450], [1350, 250], [1750, 350], [1800, 800], [1450, 900], [1500, 1200], [1850, 1350], [1800, 1800], [1300, 1700], [1000, 1450], [750, 1800]],
    boxes: [.1, .36, .62, .86], pads: [[.24, 0], [.47, .3], [.78, -.3]], ramps: [.32, .7], coins: [[.18, 0], [.55, .4], [.95, -.4]] },
];
const THC = {
  laka: { sky: ["#5ab8ff", "#bfe6ff", "#e8f6ff"], bg: "#5cb84a", offr: "#8ac850", road: "#7a7a86", curb: ["#e0202e", "#ffffff"], haze: "#d8eeff", wall: "#c89a5a" },
  mag: { sky: ["#3a3a4a", "#6a6a7a", "#9a9aa8"], bg: "#6a6a76", offr: "#8a8a96", road: "#b8b8c4", curb: ["#ffcf3a", "#2a2a30"], haze: "#9a9aa8", wall: "#3a5a9a" },
  kanal: { sky: ["#ff9a5a", "#ffcf8a", "#ffe8c0"], bg: "#3a7ab0", offr: "#d8c88a", road: "#8a6a5a", curb: ["#e0202e", "#ffffff"], haze: "#ffe0b8", wall: "#8a5a32" },
  zamek: { sky: ["#0a0a2a", "#2a2a5a", "#4a3a6a"], bg: "#1a3a6a", offr: "#3a5a3a", road: "#5a5a6a", curb: ["#ffcf3a", "#3a2a5a"], haze: "#3a3a6a", wall: "#5a4a6a" },
};
let TR = null, CL = [], NC = 0, tex = null, tex1 = null, tex2 = null, TEX_OUT = 0, decos = [], boxes = [], coinsW = [], pads = [], ramps = [], mapC = null, panC = null;
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); }
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const pack = hex => { const n = parseInt(hex.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
function buildTrack(ti) {
  TR = TRACKS[ti]; const P = TR.pts, N = P.length, raw = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < 60; k++) raw.push(cr(P[(i - 1 + N) % N], P[i], P[(i + 1) % N], P[(i + 2) % N], k / 60));
  CL = []; let acc = 0; CL.push({ x: raw[0][0], y: raw[0][1] });
  for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d; while (acc >= 4) { acc -= 4; const k = 1 - acc / d; CL.push({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k }); } }
  CL.pop(); NC = CL.length;
  for (let i = 0; i < NC; i++) { const a = CL[(i - 3 + NC) % NC], b = CL[(i + 3) % NC], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); CL[i].tx = dx / l; CL[i].ty = dy / l; CL[i].nx = -dy / l; CL[i].ny = dx / l; CL[i].a = Math.atan2(dy, dx); }
  for (let i = 0; i < NC; i++) { const a = CL[(i - 12 + NC) % NC].a, b = CL[(i + 12) % NC].a; CL[i].curve = Math.atan2(Math.sin(b - a), Math.cos(b - a)); }
  const th = THC[TR.th]; TEX_OUT = pack(TR.out === "water" ? th.bg : th.bg);
  const cc = mkC(TS, TS), g = cc.getContext("2d"); g.fillStyle = th.bg; g.fillRect(0, 0, TS, TS); g.lineJoin = "round"; g.lineCap = "round";
  const path = () => { g.beginPath(); g.moveTo(CL[0].x, CL[0].y); for (let i = 1; i < NC; i++) g.lineTo(CL[i].x, CL[i].y); g.closePath(); };
  if (TR.th === "laka" || TR.th === "zamek") { g.fillStyle = "rgba(255,255,255,.07)"; for (let x = -TS; x < TS * 2; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 48, 0); g.lineTo(x + 48 + TS * .6, TS); g.lineTo(x + TS * .6, TS); g.fill(); } }
  if (TR.th === "laka") for (let i = 0; i < 1600; i++) { g.fillStyle = ["#ffe45a", "#ffffff", "#ff8ab8", "#4aa840"][i % 4]; g.beginPath(); g.arc(rnd(i) * TS, rnd(i + 9000) * TS, 2 + rnd(i + 3) * 3, 0, TAU); g.fill(); }
  if (TR.out === "water") { g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 3; for (let i = 0; i < 900; i++) { const x = rnd(i) * TS, y = rnd(i + 5000) * TS; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); } }
  if (TR.th === "mag") { g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 3; for (let x = 0; x < TS; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, TS); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(TS, x); g.stroke(); } }
  path(); g.strokeStyle = th.wall; g.lineWidth = 2 * (TR.w + TR.off) + 14; g.stroke();
  path(); g.strokeStyle = th.offr; g.lineWidth = 2 * (TR.w + TR.off); g.stroke();
  path(); g.lineWidth = 2 * TR.w + 12; g.setLineDash([16, 16]); g.strokeStyle = th.curb[0]; g.stroke(); g.lineDashOffset = 16; g.strokeStyle = th.curb[1]; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
  path(); g.strokeStyle = "#f4f4f4"; g.lineWidth = 2 * TR.w; g.stroke(); path(); g.strokeStyle = th.road; g.lineWidth = 2 * TR.w - 8; g.stroke();
  path(); g.setLineDash([22, 26]); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.stroke(); g.setLineDash([]);
  const at = (f) => CL[Math.floor(((f % 1) + 1) % 1 * NC)];
  const quad = (c, f0, f1, l0, l1, fill) => { g.beginPath(); for (const [f, l] of [[f0, l0], [f1, l0], [f1, l1], [f0, l1]]) g.lineTo(c.x + c.tx * f + c.nx * l, c.y + c.ty * f + c.ny * l); g.closePath(); g.fillStyle = fill; g.fill(); };
  { const c = CL[0]; for (let r = 0; r < 3; r++) for (let l = -TR.w; l < TR.w; l += 10) quad(c, -15 + r * 10, -5 + r * 10, l, l + 10, ((l / 10 | 0) + r) % 2 ? "#fff" : "#111"); }
  { const c = CL[30]; g.save(); g.translate(c.x, c.y); g.rotate(c.a + PI / 2); g.font = "900 34px Arial"; g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,.7)"; g.fillText("POLSKA", 0, 0); g.restore(); }
  pads = TR.pads.map(([f, l]) => { const i = Math.floor(f * NC); const c = CL[i]; quad(c, -16, 16, l * TR.w - 20, l * TR.w + 20, "#ffcf3a"); for (let k = 0; k < 3; k++) { g.beginPath(); for (const [a, b] of [[-10 + k * 9, -14], [-2 + k * 9, 0], [-10 + k * 9, 14], [-6 + k * 9, 14], [2 + k * 9, 0], [-6 + k * 9, -14]]) g.lineTo(c.x + c.tx * a + c.nx * (l * TR.w + b), c.y + c.ty * a + c.ny * (l * TR.w + b)); g.closePath(); g.fillStyle = "#e0202e"; g.fill(); } return { i, l: l * TR.w }; });
  ramps = TR.ramps.map(f => { const i = Math.floor(f * NC), c = CL[i]; for (let k = 0; k < 6; k++) quad(c, -18 + k * 6, -13 + k * 6, -TR.w, TR.w, k % 2 ? "#a8743a" : "#c8945a"); quad(c, 18, 22, -TR.w, TR.w, "#ffcf3a"); return { i }; });
  boxes = []; for (const f of TR.boxes) { const i = Math.floor(f * NC); for (let k = -1.5; k <= 1.5; k++) { const c = CL[i]; boxes.push({ x: c.x + c.nx * k * TR.w * .42, y: c.y + c.ny * k * TR.w * .42, t: 0, i }); } }
  coinsW = []; for (const [f, l] of TR.coins) for (let k = 0; k < 5; k++) { const i = (Math.floor(f * NC) + k * 6) % NC, c = CL[i]; coinsW.push({ x: c.x + c.nx * l * TR.w, y: c.y + c.ny * l * TR.w, t: 0 }); }
  const id = g.getImageData(0, 0, TS, TS); tex = new Uint32Array(id.data.buffer);
  for (let i = 0; i < tex.length; i++) { const n = ((i * 2654435761) >>> 28) - 8, v = tex[i]; let r = (v & 255) + n, gg = (v >> 8 & 255) + n, b = (v >> 16 & 255) + n; r = r < 0 ? 0 : r > 255 ? 255 : r; gg = gg < 0 ? 0 : gg > 255 ? 255 : gg; b = b < 0 ? 0 : b > 255 ? 255 : b; tex[i] = (255 << 24 | b << 16 | gg << 8 | r) >>> 0; }
  const mip = (src, S) => { const H2 = S >> 1, o = new Uint32Array(H2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < H2; x++) { const i0 = (y * 2) * S + x * 2; let r = 0, gg = 0, b = 0; for (const q of [i0, i0 + 1, i0 + S, i0 + S + 1]) { const v = src[q]; r += v & 255; gg += v >> 8 & 255; b += v >> 16 & 255; } o[y * H2 + x] = (255 << 24 | (b >> 2) << 16 | (gg >> 2) << 8 | (r >> 2)) >>> 0; } return o; };
  tex1 = mip(tex, TS); tex2 = mip(tex1, TS >> 1);
  // Deko
  decos = []; const kinds = { laka: ["tree", "sun", "birch", "flag", "tree"], mag: ["rack", "rack", "pallet", "sign", "rack"], kanal: ["lamp", "reed", "tree", "house", "reed"], zamek: ["pine", "torch", "tower", "pine", "torch"] }[TR.th];
  for (let i = 0; i < NC; i += 9) for (const side of [-1, 1]) { if (rnd(i * 3 + side) < .35) continue; const c = CL[i], d = TR.w + TR.off + 22 + rnd(i + side * 7) * (TR.th === "mag" ? 10 : 90), x = c.x + c.nx * side * d, y = c.y + c.ny * side * d;
    let ok = true; for (let j = 0; j < NC; j += 6) { const q = CL[j]; if ((q.x - x) ** 2 + (q.y - y) ** 2 < (TR.w + TR.off + 16) ** 2) { ok = false; break; } } if (ok) decos.push({ x, y, k: kinds[(rnd(i + side) * kinds.length) | 0] }); }
  mapC = mkC(240, 240); { const m = mapC.getContext("2d"); m.scale(240 / TS, 240 / TS); m.lineJoin = "round"; path.call(null); m.beginPath(); m.moveTo(CL[0].x, CL[0].y); for (let i = 1; i < NC; i++) m.lineTo(CL[i].x, CL[i].y); m.closePath(); m.strokeStyle = "rgba(0,0,0,.6)"; m.lineWidth = 2 * TR.w + 40; m.stroke(); m.strokeStyle = "#fff"; m.lineWidth = 2 * TR.w; m.stroke(); }
  panC = makePan(TR);
}
// ---------- Grafik-Vorlagen
const DECO = {}; const DSZ = { tree: [44, 70], sun: [16, 40], birch: [30, 80], flag: [18, 46], rack: [70, 64], pallet: [40, 26], sign: [44, 44], lamp: [14, 60], reed: [24, 30], house: [70, 60], pine: [36, 80], torch: [12, 40], tower: [50, 110] };
function decoC(k) { if (DECO[k]) return DECO[k]; const [w, h] = DSZ[k], sc = 3, cc = mkC(w * sc, h * sc), g = cc.getContext("2d"); g.scale(sc, sc); g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = 1.2;
  const cx = w / 2;
  if (k === "tree") { rr(g, cx - 3, h - 22, 6, 22, 2); g.fillStyle = "#7a4a2a"; g.fill(); g.stroke(); for (const [x, y, r] of [[cx, 22, 18], [cx - 10, 32, 13], [cx + 10, 32, 13], [cx, 38, 14]]) { ell(g, x, y, r, r); g.fillStyle = rgr(g, x - 4, y - 6, 2, x, y, r, ["#9ee886", "#4aa850", "#2f7a3a"]); g.fill(); g.stroke(); } }
  if (k === "sun") { g.strokeStyle = "#3a8a2a"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, h); g.lineTo(cx, 12); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ell(g, cx + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 3, 2, a); g.fillStyle = "#ffcf2a"; g.fill(); } ell(g, cx, 10, 4, 4); g.fillStyle = "#6a3a1a"; g.fill(); }
  if (k === "birch") { rr(g, cx - 3, 20, 6, h - 20, 2); g.fillStyle = "#f4f4f0"; g.fill(); g.stroke(); g.fillStyle = "#2a2a2a"; for (let y = 26; y < h; y += 9) g.fillRect(cx - 3, y, 3 + (y % 3), 1.6); for (const [x, y, r] of [[cx, 18, 12], [cx - 8, 30, 9], [cx + 8, 28, 9]]) { ell(g, x, y, r, r * 1.2); g.fillStyle = "#8ad86a"; g.fill(); g.stroke(); } }
  if (k === "flag") { rr(g, cx - 1, 4, 2, h - 4, 1); g.fillStyle = "#8a6a4a"; g.fill(); g.fillStyle = "#fff"; g.fillRect(cx + 1, 6, 14, 6); g.fillStyle = "#e0202e"; g.fillRect(cx + 1, 12, 14, 6); g.strokeRect(cx + 1, 6, 14, 12); }
  if (k === "rack") { g.fillStyle = "#3a5a9a"; for (const x of [2, w - 6]) { g.fillRect(x, 2, 4, h - 2); g.strokeRect(x, 2, 4, h - 2); } for (let s = 0; s < 3; s++) { const y = 18 + s * 20; g.fillStyle = "#ff8a2a"; g.fillRect(2, y, w - 4, 3); g.strokeRect(2, y, w - 4, 3); for (let b = 0; b < 4; b++) { rr(g, 7 + b * 15, y - 13, 13, 13, 1); g.fillStyle = ["#d8a868", "#c89858", "#e8b878"][(b + s) % 3]; g.fill(); g.stroke(); } } }
  if (k === "pallet") { for (let s = 0; s < 2; s++) { rr(g, 2, h - 8 - s * 12, w - 4, 6, 1); g.fillStyle = "#c8945a"; g.fill(); g.stroke(); } rr(g, 6, 2, w - 12, 12, 1); g.fillStyle = "#d8a868"; g.fill(); g.stroke(); }
  if (k === "sign") { g.fillStyle = "#555"; g.fillRect(cx - 1.5, 20, 3, h - 20); rr(g, 2, 2, w - 4, 20, 3); g.fillStyle = "#ffcf3a"; g.fill(); g.stroke(); g.fillStyle = OL; g.font = "900 8px Arial"; g.textAlign = "center"; g.fillText("376 PICKI", cx, 15); }
  if (k === "lamp") { g.fillStyle = "#2a2a3a"; g.fillRect(cx - 1.5, 8, 3, h - 8); ell(g, cx, 8, 5, 4); g.fillStyle = "#ffe8a0"; g.fill(); g.stroke(); }
  if (k === "reed") { g.strokeStyle = "#5a8a3a"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(4 + i * 4, h); g.quadraticCurveTo(2 + i * 4, h / 2, 5 + i * 4, 4); g.stroke(); } g.fillStyle = "#6a3a1a"; for (let i = 0; i < 5; i += 2) { rr(g, 3 + i * 4, 4, 3, 9, 1.5); g.fill(); } }
  if (k === "house") { g.beginPath(); g.moveTo(4, 24); g.lineTo(cx, 4); g.lineTo(w - 4, 24); g.closePath(); g.fillStyle = "#c8402a"; g.fill(); g.stroke(); g.fillStyle = "#ffe8c0"; g.fillRect(8, 24, w - 16, h - 24); g.strokeRect(8, 24, w - 16, h - 24); g.fillStyle = "#6ab0e0"; for (const x of [14, 40]) { g.fillRect(x, 32, 12, 10); g.strokeRect(x, 32, 12, 10); } g.fillStyle = "#7a4a2a"; g.fillRect(cx - 5, h - 16, 10, 16); }
  if (k === "pine") { g.fillStyle = "#4a2a1a"; g.fillRect(cx - 2.5, h - 14, 5, 14); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx, 4 + i * 14); g.lineTo(cx - 8 - i * 4, 24 + i * 15); g.lineTo(cx + 8 + i * 4, 24 + i * 15); g.closePath(); g.fillStyle = i % 2 ? "#1a5a3a" : "#2a6a4a"; g.fill(); g.stroke(); } }
  if (k === "torch") { g.fillStyle = "#5a3a2a"; g.fillRect(cx - 1.5, 12, 3, h - 12); g.fillStyle = "#ff9a2a"; g.beginPath(); g.moveTo(cx, 0); g.quadraticCurveTo(cx + 6, 8, cx, 13); g.quadraticCurveTo(cx - 6, 8, cx, 0); g.fill(); g.fillStyle = "#ffe45a"; ell(g, cx, 9, 2, 3); g.fill(); }
  if (k === "tower") { g.fillStyle = "#8a8098"; g.fillRect(8, 20, w - 16, h - 20); g.strokeRect(8, 20, w - 16, h - 20); g.fillStyle = "#6a6078"; for (let y = 26; y < h; y += 10) for (let x = 10 + (y / 10 % 2) * 5; x < w - 10; x += 10) g.fillRect(x, y, 8, 1); g.beginPath(); g.moveTo(4, 22); g.lineTo(cx, 0); g.lineTo(w - 4, 22); g.closePath(); g.fillStyle = "#c8203a"; g.fill(); g.stroke(); g.fillStyle = "#ffe45a"; g.fillRect(cx - 4, 40, 8, 12); }
  return (DECO[k] = cc); }
function makePan(T) { const th = THC[T.th], cc = mkC(2400, HOR * 2), g = cc.getContext("2d"); g.scale(1, 2);
  g.fillStyle = lgr(g, 0, 0, 0, HOR, th.sky); g.fillRect(0, 0, 2400, HOR);
  if (T.night) { g.fillStyle = "#fff"; for (let i = 0; i < 120; i++) { g.globalAlpha = .4 + rnd(i) * .6; g.fillRect(rnd(i + 7) * 2400, rnd(i + 99) * 70, 1.4, 1.4); } g.globalAlpha = 1; ell(g, 400, 26, 12, 12); g.fillStyle = "#fff8d0"; g.fill(); }
  else { ell(g, 1700, 26, 14, 14); g.fillStyle = "#fff6b0"; g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(255,255,255,.85)"; const x = i * 270 + 40, y = 18 + (i * 13) % 30; for (const [dx, dy, r] of [[-12, 3, 9], [0, -3, 12], [12, 1, 9]]) { ell(g, x + dx, y + dy, r, r * .7); g.fill(); } } }
  const far = T.th === "mag" ? "#4a4a5a" : T.night ? "#2a2a4a" : T.th === "kanal" ? "#c8786a" : "#8ab0d8";
  g.fillStyle = far; g.beginPath(); g.moveTo(0, HOR); for (let x = 0; x <= 2400; x += 20) g.lineTo(x, HOR - 22 - Math.sin(x / 2400 * TAU * 5) * 12 - Math.sin(x / 2400 * TAU * 13) * 6); g.lineTo(2400, HOR); g.fill();
  const near = T.th === "mag" ? "#2a2a3a" : T.night ? "#14142a" : T.th === "kanal" ? "#8a4a5a" : "#4a8a5a";
  g.fillStyle = near; if (T.th === "mag" || T.th === "kanal") { for (let x = 0; x < 2400; x += 60) { const h = 18 + rnd(x) * 30; g.fillRect(x, HOR - h, 50, h); } } else { g.beginPath(); g.moveTo(0, HOR); for (let x = 0; x <= 2400; x += 16) g.lineTo(x, HOR - 8 - Math.abs(Math.sin(x * .021)) * 10); g.lineTo(2400, HOR); g.fill(); }
  if (T.th === "zamek") { g.fillStyle = "#2a2040"; g.fillRect(1100, HOR - 60, 120, 60); for (const x of [1090, 1200]) { g.fillRect(x, HOR - 78, 30, 78); g.beginPath(); g.moveTo(x - 4, HOR - 78); g.lineTo(x + 15, HOR - 100); g.lineTo(x + 34, HOR - 78); g.fill(); } g.fillStyle = "#ffe45a"; g.fillRect(1150, HOR - 40, 10, 12); }
  return cc; }
// ---------- Kart zeichnen
function headDraw(g, C, cs, sn) { const front = -cs, fx = sn * 1.5, R = 3;
  if (C.beaver) { ell(g, 0, 0, R * 1.05, R); g.fillStyle = rgr(g, -1, -1, .5, 0, 0, R, ["#c8885a", "#a8683a", "#7a4a20"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .25; g.stroke(); for (const s of [-1, 1]) { ell(g, s * 2.4, -2.4, .9, .9); g.fillStyle = "#7a4a20"; g.fill(); g.stroke(); }
    if (front > -.2) { for (const s of [-1, 1]) { ell(g, fx + s * 1.1, -.6, .45, .55); g.fillStyle = OL; g.fill(); } ell(g, fx, .7, 1.1, .7); g.fillStyle = "#4a2a14"; g.fill(); g.fillStyle = "#fff"; g.fillRect(fx - .7, 1.2, 1.4, 1.2); }
    g.fillStyle = "#ffd23a"; g.beginPath(); g.moveTo(-2, -2.6); for (let i = 0; i <= 4; i++) g.lineTo(-2 + i, -2.6 - (i % 2 ? 1.6 : .4)); g.lineTo(2, -2.6); g.closePath(); g.fill(); g.lineWidth = .2; g.stroke(); return; }
  if (C.braid && cs > -.3) { g.fillStyle = C.hair; for (let i = 0; i < 4; i++) { ell(g, -sn * 1.5, 2.2 + i * 1.3, 1.1 - i * .1, .8); g.fill(); g.strokeStyle = OL; g.lineWidth = .15; g.stroke(); } }
  if (C.pony && cs > -.5) { g.fillStyle = C.hair; ell(g, -sn * 2.2, -.5, 1.4, 2.2, -sn * .5); g.fill(); g.strokeStyle = OL; g.lineWidth = .15; g.stroke(); }
  ell(g, 0, 0, R, R); g.fillStyle = C.skin; g.fill(); g.strokeStyle = OL; g.lineWidth = .25; g.stroke();
  for (const s of [-1, 1]) if (Math.abs(s * cs + sn * 0) < 2) { const ex = s * R * Math.abs(cs) * .95 - sn * 0; if (Math.abs(sn) < .9 || s === -Math.sign(sn)) { } }
  // Haar
  if (C.hair && !C.mohawk) { g.fillStyle = C.hair; g.beginPath(); if (cs > 0) g.arc(0, 0, R, -PI * 1.05, PI * .05 + (C.braid || C.pony ? 0 : 0)); else g.arc(0, 0, R, PI * 1.05, TAU - .05); if (cs > 0) { g.lineTo(R, .8); g.quadraticCurveTo(0, 2.6 * cs, -R, .8); } else { g.quadraticCurveTo(fx, -1.2 + front * .4, -R * .98, -.4); } g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = .2; g.stroke(); }
  if (C.mohawk) { g.fillStyle = C.hair; g.beginPath(); g.moveTo(-.9 + fx * .3, -2.6); g.lineTo(fx * .3 + sn * 2, -5.6); g.lineTo(.9 + fx * .3, -2.6); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = .2; g.stroke(); }
  if (C.id === "h" && cs > -.3) { g.fillStyle = "#c8a080"; g.beginPath(); g.arc(0, .3, R * .98, .15, PI - .15); g.lineTo(-R * .9, .6); g.quadraticCurveTo(0, 1.8, R * .9, .6); g.closePath(); g.globalAlpha = Math.min(1, cs + .3); g.fill(); g.globalAlpha = 1; }
  if (front > -.25) { const vis = Math.min(1, (front + .25) * 2);
    g.globalAlpha = vis; for (const s of [-1, 1]) { const ex = fx + s * 1.15 * Math.max(.3, Math.abs(cs)); ell(g, ex, -.4, .38, .45); g.fillStyle = OL; g.fill(); if (C.glasses) { g.strokeStyle = "#111"; g.lineWidth = .28; rr(g, ex - .9, -1.2, 1.8, 1.5, .4); g.stroke(); } }
    if (C.glasses) { g.beginPath(); g.moveTo(fx - .25, -.5); g.lineTo(fx + .25, -.5); g.stroke(); }
    g.strokeStyle = OL; g.lineWidth = .25; g.beginPath(); g.moveTo(fx - .9, 1.3); g.quadraticCurveTo(fx, 1.9, fx + .9, 1.3); g.stroke(); g.globalAlpha = 1; }
  else if (C.glasses) { g.strokeStyle = "#111"; g.lineWidth = .25; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * .98, -.6); g.lineTo(s * R * .6, -.3); g.stroke(); } }
}
// 3D-Kart-Modell (kleine Flächen, sortiert, schattiert)
const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
function boxM(L, f0, f1, r0, r1, h0, h1, c) { const q = (p, n) => L.push({ p, n, c });
  q([[f1, r0, h0], [f1, r1, h0], [f1, r1, h1], [f1, r0, h1]], [1, 0, 0]); q([[f0, r1, h0], [f0, r0, h0], [f0, r0, h1], [f0, r1, h1]], [-1, 0, 0]);
  q([[f0, r1, h0], [f1, r1, h0], [f1, r1, h1], [f0, r1, h1]], [0, 1, 0]); q([[f1, r0, h0], [f0, r0, h0], [f0, r0, h1], [f1, r0, h1]], [0, -1, 0]);
  q([[f0, r0, h1], [f0, r1, h1], [f1, r1, h1], [f1, r0, h1]], [0, 0, 1]); }
function cylM(L, f, r, h, rad, w, c, rim) { const N = 12, ra = r - w / 2, rb = r + w / 2, out = r > 0 ? rb : ra, cap = [];
  for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, am = (a0 + a1) / 2; L.push({ p: [[f + Math.cos(a0) * rad, ra, h + Math.sin(a0) * rad], [f + Math.cos(a1) * rad, ra, h + Math.sin(a1) * rad], [f + Math.cos(a1) * rad, rb, h + Math.sin(a1) * rad], [f + Math.cos(a0) * rad, rb, h + Math.sin(a0) * rad]], n: [Math.cos(am), 0, Math.sin(am)], c }); cap.push([f + Math.cos(a0) * rad * .98, out, h + Math.sin(a0) * rad * .98]); }
  L.push({ p: cap, n: [0, Math.sign(r), 0], c: "#2a2a30", ol: 1 }); const hub = cap.map(([cf, cr2, ch]) => [f + (cf - f) * .55, out + Math.sign(r) * .05, h + (ch - h) * .55]); L.push({ p: hub, n: [0, Math.sign(r), 0], c: rim }); }
const KMOD = {};
function loft(L, secs, colFn, M = 10) {
  const ring = (S) => { const pts = []; for (let k = 0; k <= M; k++) { const t = -.2 + (PI + .4) * k / M, ct = Math.cos(t), st = Math.max(0, Math.sin(t)); pts.push([S.f, S.w * Math.sign(ct) * Math.pow(Math.abs(ct), .55), S.h0 + (S.h1 - S.h0) * Math.pow(st, .5)]); } return pts; };
  const R = secs.map(ring);
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < M; k++) { const A = R[i], B = R[i + 1], p = [A[k], A[k + 1], B[k + 1], B[k]];
    const u = [B[k][0] - A[k][0], B[k][1] - A[k][1], B[k][2] - A[k][2]], v = [A[k + 1][0] - A[k][0], A[k + 1][1] - A[k][1], A[k + 1][2] - A[k][2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const m = p.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
    const cz = (secs[i].h0 + secs[i].h1) / 2 - 1; if (n[1] * m[1] + n[2] * (m[2] - cz) + n[0] * 0 < 0) n = n.map(x => -x); const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    L.push({ p, n, c: colFn(m[0], m[1], m[2], i, k), smooth: 1 }); }
  const cap = (Rg, dir, c) => L.push({ p: dir > 0 ? Rg.slice() : Rg.slice().reverse(), n: [dir, 0, 0], c });
  cap(R[R.length - 1], 1, colFn(secs[secs.length - 1].f, 0, 0, -1, -1)); cap(R[0], -1, colFn(secs[0].f, 0, 0, -2, -2)); }
const hsh = (a, b) => { const x = Math.sin(a * 91.7 + b * 47.3) * 9137.1; return x - Math.floor(x); };
function kartModel(C) { if (KMOD[C.id]) return KMOD[C.id]; const L = [], A = [], id = C.id;
  boxM(L, -9, 8.5, -4.4, 4.4, 1, 1.9, "#2a2a32");
  boxM(L, -9.4, -5.6, -2.6, 2.6, 1.8, 4.4, "#7a7a88"); for (const sd of [-1.5, 1.5]) cylM(L, -9.9, sd, 4, .6, .1, "#9a9aa8", "#1a1a1a");
  const rim = { h: "#e0202e", t: "#ffffff", s: "#ff8a2a", m: "#3a7ad0", d: "#ffcf3a", b: "#c8945a" }[id];
  for (const [f, r, rad, w] of [[-6.6, -6.9, 2.7, 2.8], [-6.6, 6.9, 2.7, 2.8], [6.4, -6.2, 2.1, 2.1], [6.4, 6.2, 2.1, 2.1]]) cylM(L, f, r, rad, rad, w, "#1e1e26", rim);
  const sec = (arr) => arr.map(([f, w, h0, h1]) => ({ f, w, h0, h1 }));
  if (id === "h") { loft(L, sec([[-8.8, 4.2, 1.6, 3.4], [-5, 5.8, 1.4, 4.2], [0, 5.6, 1.4, 4.4], [4.5, 4.4, 1.4, 3.8], [8.5, 3.2, 1.5, 3], [10.8, 1.8, 1.7, 2.4]]), (f, r, h, i, k) => k < 0 ? "#e0202e" : h > 3 ? (Math.abs(r) < .9 && f > -5 ? "#e0202e" : "#ffffff") : "#e0202e");
    A.push({ p: [-9, 3.4, 5], f: (g, x, y, cs, sn) => { g.strokeStyle = "#444"; g.lineWidth = .25; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9); g.stroke(); const wv = Math.sin(frame * .3) * .6; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x - 4 * sn - .1 + wv, y - 9.2); g.lineTo(x - 4 * sn + wv, y - 7.6); g.lineTo(x, y - 7.6); g.fill(); g.fillStyle = "#e0202e"; g.beginPath(); g.moveTo(x, y - 7.6); g.lineTo(x - 4 * sn + wv, y - 7.6); g.lineTo(x - 4 * sn + wv * 1.2, y - 6.1); g.lineTo(x, y - 6.2); g.fill(); } }); }
  if (id === "t") { loft(L, sec([[-8.8, 4.6, 1.6, 4], [-5, 6.2, 1.4, 5], [0, 6, 1.4, 5.2], [4.5, 5, 1.4, 4.4], [8.5, 3.6, 1.5, 3.4], [10.6, 2, 1.7, 2.6]]), (f, r, h, i, k) => (k >= 0 && hsh(i * 3 + 1, k) < .18 && h > 2.4) ? "#ffffff" : h < 2 ? "#c8326a" : "#ff7ab0");
    A.push({ p: [-9.6, 0, 7.2], f: (g, x, y, cs) => { if (cs < -.2) return; g.save(); g.translate(x, y); g.scale(Math.max(.25, cs) * 1.4, 1.4); heartPath(g, 0, -1.5, .45); g.fillStyle = "#ff3a7a"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = .3; g.stroke(); g.restore(); } }); }
  if (id === "s") { loft(L, sec([[-8.8, 4, 1.6, 3.2], [-5, 5.4, 1.4, 3.8], [0, 5.2, 1.4, 3.9], [5, 4, 1.4, 3.2], [9, 2.8, 1.5, 2.6], [11.4, 1.4, 1.7, 2.1]]), (f, r, h, i, k) => { if (k < 0) return "#ff8a2a"; const fl = f + Math.sin(Math.abs(r) * 1.7) * 2.2; return fl > 6 ? "#ffcf3a" : fl > 3 ? "#ff8a2a" : fl > 1 && h > 2.4 ? "#e0402a" : h < 2 ? "#22222c" : "#4a4a5e"; });
    A.push({ p: [-9.8, 0, 6.2], f: (g, x, y) => { g.save(); g.translate(x, y); g.scale(1.3, 1.3); drawCup(g, 0, 0, 0); g.restore(); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = .3; for (let i = 0; i < 2; i++) { const t = (frame * .02 + i * .5) % 1; g.globalAlpha = 1 - t; g.beginPath(); g.moveTo(x - .5 + i, y - 2 - t * 4); g.quadraticCurveTo(x + .8 + i, y - 3.5 - t * 4, x - .3 + i, y - 5 - t * 4); g.stroke(); } g.globalAlpha = 1; } }); }
  if (id === "m") { loft(L, sec([[-8.8, 4.4, 1.6, 3.6], [-5, 5.8, 1.4, 4.3], [0, 5.6, 1.4, 4.5], [4.5, 4.6, 1.4, 3.9], [8.5, 3.4, 1.5, 3.1], [10.8, 2, 1.7, 2.5]]), (f, r, h, i, k) => k < 0 ? "#3a7ad0" : f > 7.5 ? "#3a7ad0" : (hsh(i + 7, k * 2) < .22 && h > 2) ? "#1e1e26" : h < 1.9 ? "#9ab8d8" : "#ffffff");
    boxM(L, -10.6, -7.4, -2.2, 2.2, 4.4, 9.6, "#ffffff"); L.push({ p: [[-10.6, -2.2, 9.6], [-10.6, 2.2, 9.6], [-9, 2.2, 11.4], [-9, -2.2, 11.4]], n: [-.75, 0, .66], c: "#3a7ad0" }); L.push({ p: [[-9, -2.2, 11.4], [-9, 2.2, 11.4], [-7.4, 2.2, 9.6], [-7.4, -2.2, 9.6]], n: [.75, 0, .66], c: "#5a9ae8" });
    A.push({ p: [-10.7, 0, 7.4], f: (g, x, y, cs) => { if (cs < .2) return; g.save(); g.translate(x, y); g.scale(cs, 1); g.fillStyle = "#3a7ad0"; g.font = "900 1.5px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MILK", 0, 0); g.restore(); } }); }
  if (id === "d") { boxM(L, -8.6, 9, -5, 5, 1.6, 4.6, "#ffcf3a"); for (let q = 0; q < 6; q++) boxM(L, 9, 9.3, -5 + q * 10 / 6, -5 + (q + 1) * 10 / 6, 1.6, 4.6, q % 2 ? "#1e1e26" : "#ffcf3a");
    for (const r of [-3.4, 3.4]) boxM(L, 9.4, 10.2, r - .4, r + .4, 1.2, 13, "#3a3a44"); boxM(L, 9.4, 10.2, -3.8, 3.8, 11.6, 12.4, "#3a3a44"); for (const r of [-2.2, 2.2]) { boxM(L, 10.2, 16.5, r - .5, r + .5, 1.1, 1.6, "#5a5a66"); boxM(L, 10.2, 10.8, r - .5, r + .5, 1.1, 5, "#5a5a66"); }
    for (const [f, r] of [[-7.8, -4.4], [-7.8, 4.4], [3.6, -4.4], [3.6, 4.4]]) boxM(L, f - .3, f + .3, r - .3, r + .3, 4.6, 16, "#2a2a32"); boxM(L, -8.2, 4, -4.8, -4, 15.6, 16.2, "#2a2a32"); boxM(L, -8.2, 4, 4, 4.8, 15.6, 16.2, "#2a2a32"); boxM(L, -8.2, -7.4, -4.8, 4.8, 15.6, 16.2, "#2a2a32"); boxM(L, 3.2, 4, -4.8, 4.8, 15.6, 16.2, "#2a2a32");
    A.push({ p: [-2, 0, 16.8], f: (g, x, y) => { const on = frame % 30 < 15; ell(g, x, y - .6, 1, 1); g.fillStyle = on ? "#ffb02a" : "#a85a10"; g.fill(); g.strokeStyle = OL; g.lineWidth = .2; g.stroke(); if (on) { g.globalAlpha = .3; ell(g, x, y - .6, 3, 3); g.fill(); g.globalAlpha = 1; } } }); }
  if (id === "b") { const sc = []; for (let f = -9; f <= 10.6; f += 2.2) sc.push([f, f > 8 ? 4.2 : 5.2, 1.3, f > 8 ? 4.4 : 5]); loft(L, sec(sc), (f, r, h, i, k) => k < 0 ? "#e8c890" : (i % 2 ? "#8a5a32" : "#7a4a28"));
    L.push({ p: [[-9, -2.4, 2.6], [-9, 2.4, 2.6], [-15, 2.8, 1.6], [-15, -2.8, 1.6]], n: [0, 0, 1], c: "#4a2a14" }); L.push({ p: [[-15, -2.8, 1.6], [-15, 2.8, 1.6], [-9, 2.4, 2.6], [-9, -2.4, 2.6]], n: [0, 0, -1], c: "#3a2010" });
    A.push({ p: [10.8, 0, 3.2], f: (g, x, y, cs, sn) => { if (cs > -.2) return; g.strokeStyle = "#a8743a"; g.lineWidth = .25; for (let r = 1; r < 4; r++) { ell(g, x, y, r * Math.max(.2, Math.abs(sn) < .9 ? -cs : .2), r * .8); g.stroke(); } } }); }
  boxM(L, -5.6, -4.4, -2.6, 2.6, 3.4, 7, id === "h" ? "#e0202e" : id === "t" ? "#c8326a" : id === "s" ? "#2a2a36" : id === "m" ? "#3a7ad0" : id === "d" ? "#2a2a32" : "#5a3a20");
  for (const F of L) F.rgb = hex2rgb(F.c);
  return (KMOD[id] = { L, A }); }
function drawKart(g, k, va, s, x, y) {
  const C = k.C; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.3)"; ell(g, 0, .3, 10, 3); g.fill();
  g.translate(0, -k.z - (k.hop || 0)); if (k.shrink > 0) g.scale(.62, .62);
  if (k.spin > 0) va += k.spin * .45;
  const cs = Math.cos(va), sn = Math.sin(va), KP = .42, P = (f, r, h) => [r * cs + f * sn, -(f * cs - r * sn) * KP - h], dep = (f, r, h) => f * cs - r * sn - h * .35;
  const tc = [-cs * .92, sn * .92, .42], lt = [-cs * .55 - sn * .45, sn * .55 - cs * .45, .75], ll = Math.hypot(...lt);
  const items = [];
  const MD = kartModel(C); for (const a of MD.A) items.push({ d: dep(...a.p), at: a });
  for (const F of MD.L) { const n = F.n; if (n[0] * tc[0] + n[1] * tc[1] + n[2] * tc[2] <= 0.01) continue; let d = 0; for (const p of F.p) d += dep(...p); d /= F.p.length;
    const br = .58 + .5 * Math.max(0, (n[0] * lt[0] + n[1] * lt[1] + n[2] * lt[2]) / ll); items.push({ d, F, br }); }
  items.push({ d: dep(-3, 0, 7), drv: 1 }); items.push({ d: dep(3.4, 0, 6.2), whl: 1 });
  items.sort((a, b) => b.d - a.d);
  g.lineJoin = "round";
  for (const it of items) {
    if (it.F) { const F = it.F, [r, gg, b] = F.rgb, k2 = it.br; g.beginPath(); for (const p of F.p) g.lineTo(...P(...p)); g.closePath(); const col = "rgb(" + Math.min(255, r * k2 | 0) + "," + Math.min(255, gg * k2 | 0) + "," + Math.min(255, b * k2 | 0) + ")"; g.fillStyle = col; g.fill(); if (F.smooth) { g.strokeStyle = col; g.lineWidth = .08; } else { g.strokeStyle = "rgba(20,10,20,.5)"; g.lineWidth = .1; } g.stroke(); }
    else if (it.at) { const [ax, ay] = P(...it.at.p); it.at.f(g, ax, ay, cs, sn); }
    else if (it.whl) { const [wx, wy] = P(3.4, 0, 6.2); g.strokeStyle = "#1a1a1a"; g.lineWidth = .55; ell(g, wx, wy, 1.7 * Math.max(.25, Math.abs(sn) * .3 + Math.abs(cs)), .9); g.stroke(); const [bx, by] = P(1.5, 0, 3.6); g.lineWidth = .4; g.beginPath(); g.moveTo(bx, by); g.lineTo(wx, wy); g.stroke(); }
    else drawDriver(g, C, cs, sn, P);
  }
  if (k.boost > 0) for (const r of [-1.6, 1.6]) { const [px, py] = P(-10.2, r, 4.6); const fl = 2 + Math.random() * 2.5, ex = px - sn * fl * 1.4, ey = py + cs * fl * .5; g.globalCompositeOperation = "lighter"; g.fillStyle = k.boostCol || "#ffb02a"; g.globalAlpha = .75; g.beginPath(); g.moveTo(px - .9, py); g.quadraticCurveTo(ex, ey - .6, ex, ey); g.quadraticCurveTo(ex, ey + .6, px + .9, py); g.closePath(); g.fill(); g.fillStyle = "#fff8c0"; ell(g, px, py, .55, .55); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  if (k.drift && k.dlvl > 0 && !k.z) { const col = ["", "#5ac8ff", "#ff9a2a", "#d86aff"][k.dlvl]; for (const r of [-6.9, 6.9]) { const [px, py] = P(-7, r, .3); for (let i = 0; i < 4; i++) { g.fillStyle = i ? col : "#fff"; star5(g, px + (Math.random() - .5) * 3.5, py - Math.random() * 2.5, .9 - i * .1, .35, Math.random()); g.fill(); } } }
  if (k.star > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha = .25 + .15 * Math.sin(frame * .4); g.fillStyle = ["#ffe45a", "#ff8ab8", "#7ad0ff"][(frame >> 2) % 3]; ell(g, 0, -6, 13, 10); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  if (k.hold && k.item && !k.shield) { const [hx, hy] = P(-14, 0, 2.5); g.save(); g.translate(hx, hy); g.scale(.42, .42); drawIcon(g, k.item.replace("3", ""), 0, 0, 1); g.restore(); }
  if (k.roul > 0 || k.showT > 0) { const [bx, by] = P(-2.5, 0, 21); const it = k.roul > 0 ? ITEMLIST[(k.roul >> 2) % ITEMLIST.length] : k.item; if (it) { const pop = k.roul > 0 ? 1 : 1 + Math.max(0, k.showT - 42) * .04;
      g.save(); g.translate(bx, by); g.scale(pop, pop); ell(g, 0, 0, 5, 5); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); g.strokeStyle = k.roul > 0 ? "#ffcf3a" : "#6ac83a"; g.lineWidth = .7; g.stroke(); g.beginPath(); g.moveTo(-1.2, 4.6); g.lineTo(0, 6.4); g.lineTo(1.2, 4.6); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); drawIcon(g, it, 0, 0, .28); g.restore(); } }
  if (k.shield) { const n = k.shield, ty = (k.item || "pierog").replace("3", ""); for (let i = 0; i < n; i++) { const a = frame * .12 + i / n * TAU, [px, py] = P(Math.cos(a) * 13, Math.sin(a) * 13, 4.5); g.save(); g.translate(px, py); g.scale(.36, .36); drawIcon(g, ty, 0, 0, 1); g.restore(); } }
  if (k.thr) { const t = k.thr, u = 1 - t.t / t.T; const f = t.back ? -1 - u * 15 : 1 + u * 15, h = t.back ? 12 + Math.sin(u * PI) * 14 : 10 + Math.sin(u * PI) * 6; const [tx, ty] = P(f, 0, h);
    g.save(); g.translate(tx, ty); g.rotate(u * 6); g.scale(.5, .5); drawIcon(g, t.it, 0, 0, 1); g.restore(); }
  g.restore();
}
function drawDriver(g, C, cs, sn, P) {
  const [bx, by] = P(-2.6, 0, 7.6), bw = 2.9 * (.75 + .25 * Math.abs(cs));
  g.beginPath(); g.moveTo(bx - bw, by + 2.6); g.quadraticCurveTo(bx - bw - .3, by - 2.6, bx, by - 3); g.quadraticCurveTo(bx + bw + .3, by - 2.6, bx + bw, by + 2.6); g.closePath();
  g.fillStyle = lgr(g, bx - bw, 0, bx + bw, 0, [C.shirt, C.shirt, shadeK(C.shirt, .78)]); g.fill(); g.strokeStyle = OL; g.lineWidth = .2; g.stroke();
  if (cs > .35) { g.textAlign = "center"; g.textBaseline = "middle"; if (C.id === "h") { g.fillStyle = "#e0202e"; g.fillRect(bx - bw * .9, by + .2, bw * 1.8, .7); } g.fillStyle = C.milk ? "#3a7ad0" : C.id === "h" ? "#e0202e" : "rgba(255,255,255,.85)"; g.font = "900 1.15px Arial"; g.fillText(C.back, bx, by - 1.1); }
  if (cs < -.3) { g.textAlign = "center"; g.textBaseline = "middle"; if (C.milk) { g.fillStyle = "#3a7ad0"; g.font = "900 .9px Arial"; g.fillText("WE ♥", bx + sn * .8, by - .9); g.fillText("MILK", bx + sn * .8, by + .2); } else if (C.id === "h") { g.fillStyle = "#e0202e"; g.font = "900 .85px Arial"; g.fillText("POLSKA", bx + sn * .8, by - .5); } }
  for (const r of [-1, 1]) { const [sx, sy] = P(-2.6, r * 2.4, 9.2), [hx, hy] = P(3, r * 1.5, 6.4); g.strokeStyle = C.tattoo ? C.skin : C.shirt; g.lineWidth = 1.25; g.lineCap = "round"; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + hx) / 2, sy + 1.2, hx, hy); g.stroke(); g.strokeStyle = OL; g.lineWidth = .15; g.stroke(); ell(g, hx, hy, .7, .7); g.fillStyle = C.skin; g.fill(); }
  const [nx, ny] = P(-2.6, 0, 10.6); ell(g, nx, ny, 1, .8); g.fillStyle = C.skin; g.fill();
  const [hx, hy] = P(-2.5, 0, 12.6); g.save(); g.translate(hx, hy); g.scale(.82, .82); headDraw(g, C, cs, sn); g.restore(); }
function shadeK(h, k) { const [r, g, b] = hex2rgb(h); return "rgb(" + (r * k | 0) + "," + (g * k | 0) + "," + (b * k | 0) + ")"; }
// ---------- Items
const ITEMS = { pierog: "Pieróg", pierog3: "3 pierogi", ogorek3: "3 ogórki", kawa3: "3 kawy", ogorek: "Ogórek", kielbasa: "Kiełbasa", kielbasa3: "3 kiełbasy", kawa: "Kawa", paczek: "Pączek", bobr: "Bóbr", pups: "Pups-chmura", coin: "Złoty" };
function drawIcon(g, it, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  if (it === "pierog") drawPierog(g, 0, 2, 1.6, 0);
  else if (it === "pierog3") { drawPierog(g, -6, 4, 1.1, 0); drawPierog(g, 6, 4, 1.1, 0); drawPierog(g, 0, -3, 1.1, 0); }
  else if (it === "ogorek") drawCucumber(g, 0, 0, 1.3, -.4);
  else if (it === "ogorek3") { for (let i = -1; i <= 1; i++) drawCucumber(g, i * 4, i * 3, .8, -.4); }
  else if (it === "kawa3") { for (const [dx, dy] of [[-6, 4], [6, 4], [0, -4]]) drawCup(g, dx, dy, 0); }
  else if (it === "kielbasa") drawSausage(g, 0, 0, 1.7, -.3);
  else if (it === "kielbasa3") { for (let i = -1; i <= 1; i++) drawSausage(g, i * 5, i * 2, 1.1, -.3); }
  else if (it === "kawa") { g.scale(1.6, 1.6); drawCup(g, 0, 0, 0); }
  else if (it === "paczek") drawPaczek(g, 0, 0, 1.8);
  else if (it === "bobr") drawBeaver(g, 0, 2, 1.1, 0);
  else if (it === "pups") { for (const [dx, dy, r] of [[-5, 2, 6], [3, -2, 7], [6, 4, 5]]) { ell(g, dx, dy, r, r * .85); g.fillStyle = "#8ac850"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); } }
  else if (it === "coin") drawCoin(g, 0, 0, 1.4, 0);
  g.restore(); }
function drawCucumber(g, x, y, s, rot) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot); rr(g, -8, -3.5, 16, 7, 3.5); g.fillStyle = lgr(g, 0, -3.5, 0, 3.5, ["#7ad04a", "#3a8a2a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); g.fillStyle = "#c8f0a0"; for (let i = -5; i <= 5; i += 3.3) { ell(g, i, -.8, .7, .5); g.fill(); } g.restore(); }
function drawBeaver(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); ell(g, -6, 2, 5, 2.4, -.3); g.fillStyle = "#5a3a20"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); ell(g, 0, 0, 7, 5.5); g.fillStyle = "#a8683a"; g.fill(); g.stroke(); ell(g, 5, -3, 4, 3.6); g.fill(); g.stroke(); ell(g, 6, -4, .8, .9); g.fillStyle = OL; g.fill(); g.fillStyle = "#fff"; g.fillRect(7.4, -1.4, 1.6, 2); g.restore(); }
function drawCoin(g, x, y, s, t) { const w = Math.abs(Math.cos(t)); g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 0, 5 * Math.max(.15, w), 5); g.fillStyle = lgr(g, 0, -5, 0, 5, ["#fff3a0", "#ffc82a", "#c8901a"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .7; g.stroke(); if (w > .4) { g.fillStyle = "#a86a10"; g.font = "900 4px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("zł", 0, .3); } g.restore(); }
function drawCrate(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); const w = 5 + Math.abs(Math.cos(t)) * 2; rr(g, -w, -12, w * 2, 12, 1.6); g.fillStyle = "rgba(255,240,200,.92)"; g.fill(); g.strokeStyle = OL; g.lineWidth = .6; g.stroke(); g.fillStyle = "#e0202e"; g.fillRect(-w, -7.2, w * 2, 2.4); g.fillRect(-1.2, -12, 2.4, 12); drawPierog(g, 0, -5.4, .7, 0); g.restore(); }
// ---------- Rennen
let karts = [], P1 = null, shots = [], fxs = [], race = null, cup = null, cam = { x: 0, y: 0, a: 0, h: 21 }, sel = { ch: 0, track: 0, cup: true };
const BASE = [3.2, 3.65, 4.05];
function nearest(k) { let best = k.idx, bd = 1e9; for (let o = -14; o <= 26; o++) { const i = (k.idx + o + NC) % NC, c = CL[i], d = (c.x - k.x) ** 2 + (c.y - k.y) ** 2; if (d < bd) { bd = d; best = i; } } return best; }
function mkKart(id, slot) { const C = CH[id], i = (NC - 12 - slot * 7) % NC, c = CL[(i + NC) % NC], side = slot % 2 ? 1 : -1;
  return { C, x: c.x + c.nx * side * 22, y: c.y + c.ny * side * 22, a: c.a, v: 0, idx: (i + NC) % NC, lap: 0, cp: 0, z: 0, vz: 0, hop: 0, drift: 0, dT: 0, dlvl: 0, boost: 0, spin: 0, star: 0, shrink: 0, coins: 0, item: null, roul: 0, n: 0, shield: 0, fall: 0, fin: 0, place: slot + 1, ai: id !== CH[ROSTER[sel.ch]].id, lane: (rnd(slot * 13) - .5) * .9, useT: 0, trick: 0, air: false, wrongT: 0, lastLat: 0, said: 0 }; }
function startRace(ti) {
  buildTrack(ti); const me = ROSTER[sel.ch], order = ROSTER.filter(r => r !== me); order.sort(() => Math.random() - .5);
  const grid = cup && cup.order ? cup.order.filter(r => r !== me) : order; karts = grid.map((id, i) => mkKart(id, i)); P1 = mkKart(me, grid.length); P1.ai = false; karts.push(P1);
  shots = []; fxs = []; smoke = []; race = { t: 0, phase: "count", cnt: 240, startHit: 0, finT: 0, fin: [], ti, lastLapSaid: 0 }; mode = "race"; paused = false; cam.x = P1.x - Math.cos(P1.a) * 40; cam.y = P1.y - Math.sin(P1.a) * 40; cam.a = P1.a;
  song = null; engineOn(); say(pick(SAYK.start), 3);
}
function lat(k) { const c = CL[k.idx]; return (k.x - c.x) * c.nx + (k.y - c.y) * c.ny; }
function maxSpeed(k) { const base = BASE[opt.diff] * k.C.sp * (1 + k.coins * .006); let m = base; if (k.ai) { const pi = P1.idx + P1.lap * NC, ki = k.idx + k.lap * NC, gap = (pi - ki) / NC; m *= 1 + Math.max(-.08, Math.min(.12, gap * .35)) - (k.place === 1 && gap < -.2 ? .04 : 0); m *= .97 + opt.diff * .015; }
  if (k.boost > 0) m = base * 1.55; if (k.star > 0) m = Math.max(m, base * 1.35); if (k.shrink > 0) m *= .72; return m; }
function hitKart(k, hard) { if (k.star > 0 || k.fall || k.spin > 0) return false; if (k.shield) { k.shield--; k.n = k.shield; if (!k.n) { k.item = null; k.hold = false; } burst(k.x, k.y, 10, "#fff6d0"); return false; }
  k.spin = hard ? 70 : 50; k.v *= .35; k.drift = 0; k.dT = 0; k.boost = 0; if (hard) k.vz = 3.2; const lost = Math.min(k.coins, 3); k.coins -= lost;
  burst(k.x, k.y, 14, "#ffe45a"); if (k === P1) { say(pick(SAYK.hit), 2); shakeT = 10; tone(300, 80, .3, .1, "sawtooth"); } else { if (k.C.lines && Math.random() < .5 && dist2(k, P1) < 260 ** 2) say(pick(k.C.lines.hit), 1, k.C.voice); noise(.15, .08, 700); } return true; }
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
let shakeT = 0, smoke = [];
function burst(x, y, n, col) { for (let i = 0; i < n; i++) fxs.push({ x, y, z: 4, vx: (Math.random() - .5) * 3, vy: (Math.random() - .5) * 3, vz: 1 + Math.random() * 2.5, life: 30, col }); }
function rollItem(k) { const p = (k.place - 1) / Math.max(1, karts.length - 1), r = Math.random();
  if (p < .2) return r < .4 ? "pierog" : r < .68 ? "ogorek" : r < .82 ? "ogorek3" : r < .92 ? "pierog3" : "coin";
  if (p < .6) return r < .22 ? "kawa" : r < .44 ? "kielbasa" : r < .6 ? "pierog3" : r < .72 ? "kawa3" : r < .86 ? "ogorek3" : "pierog";
  return r < .22 ? "kielbasa3" : r < .42 ? "paczek" : r < .58 ? "kawa" : r < .7 ? "bobr" : r < .8 ? "pups" : "kielbasa"; }
const THROW = { pierog: 1, pierog3: 1, ogorek: 1, ogorek3: 1, kawa: 1, kawa3: 1 }, ORB = { pierog3: 1, ogorek3: 1, kawa3: 1 };
function launch(k, it, back) { const c = Math.cos(k.a), s = Math.sin(k.a);
  if (it === "pierog") { const d = back ? -1 : 1, sp = back ? 5 : k.v + 5; shots.push({ t: "pierog", x: k.x + c * 16 * d, y: k.y + s * 16 * d, vx: c * sp * d, vy: s * sp * d, idx: k.idx, own: k, life: 400, z: 9, zv: 1.2, z0: 2, arm: back ? 12 : 0 }); tone(500, 900, .15, .06, "triangle"); }
  else if (it === "ogorek") { if (back) shots.push({ t: "ogorek", x: k.x - c * 14, y: k.y - s * 14, vx: 0, vy: 0, idx: k.idx, own: k, life: 2400, z: 10, zv: 1.5, z0: 0, arm: 20 }); else shots.push({ t: "ogorek", x: k.x + c * 14, y: k.y + s * 14, vx: c * (k.v + 3), vy: s * (k.v + 3), vz: 3.2, fly: 1, idx: k.idx, own: k, life: 2400, z: 6, arm: 40 }); noise(.08, .05, 1500); }
  else if (it === "kawa" && back) { shots.push({ t: "pierog", skin: "kawa", x: k.x - c * 16, y: k.y - s * 16, vx: -c * 5.5, vy: -s * 5.5, idx: k.idx, own: k, life: 300, z: 9, zv: 1.2, z0: 3, arm: 12 }); tone(600, 1000, .2, .06, "triangle"); }
  else if (it === "kawa") { const tgt = karts.filter(o => o.place === k.place - 1)[0]; shots.push({ t: "kawa", x: k.x + c * 16, y: k.y + s * 16, idx: k.idx, own: k, tgt, life: 500, z: 8, zv: .8, z0: 3, sp: 7.2 }); tone(600, 1000, .2, .06, "triangle"); } }
function useItem(k, back) { const it = k.item; k.hold = false; if (!it || k.roul > 0 || k.fall || k.thr) return; const c = Math.cos(k.a), s = Math.sin(k.a);
  const spend = () => { k.n--; if (k.n <= 0) { k.item = null; k.shield = 0; } else if (ORB[it]) k.shield = k.n; };
  if (k !== P1 && k.C.lines && Math.random() < .3 && dist2(k, P1) < 300 ** 2) say(pick(k.C.lines.over), 1, k.C.voice);
  if (THROW[it]) { const base = it.replace("3", ""); spend(); k.thr = { it: base, back: !!back, t: back ? 16 : 9, T: back ? 16 : 9 }; if (k === P1) noise(.06, .04, 2500); return; }
  if (it === "kielbasa" || it === "kielbasa3") { k.boost = 70; k.boostCol = "#ffb02a"; spend(); if (k === P1) { say(pick(SAYK.boost), 2); tone(300, 900, .3, .07, "sawtooth"); } }
  else if (it === "paczek") { k.star = 420; spend(); if (k === P1) { say("Pączek! Mniam!", 2); [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .1, .06, "square", i * .06)); } }
  else if (it === "bobr") { const tgt = karts.find(o => o.place === 1 && !o.fin); shots.push({ t: "bobr", x: k.x, y: k.y, idx: k.idx, own: k, tgt, life: 1200, z: 6, sp: 8.6 }); spend(); say("BÓBR KURWA!", 3); }
  else if (it === "pups") { spend(); sFart(); for (const o of karts) if (o !== k && o.place < k.place + 2 && o !== k) { if (o.star > 0) continue; o.shrink = 220; hitKart(o, false); } fxs.push({ t: "flash", life: 30 }); if (k === P1) say("Przepraszam!", 2); }
  else if (it === "coin") { k.coins = Math.min(10, k.coins + 2); spend(); sCoinK(); }
}
const sCoinK = () => { tone(988, 988, .05, .045); tone(1319, 1319, .12, .045, "square", .05); };
function physicsK(k, inp) {
  if (k.fin && k === P1) inp = aiInput(k);
  const C = k.C; k.idx = nearest(k); const c = CL[k.idx], L = lat(k), roadW = TR.w;
  // Runden
  if (k.idx > NC * .45 && k.idx < NC * .55) k.cp = 1;
  if (k.prevIdx != null && k.prevIdx > NC * .9 && k.idx < NC * .1) { if (k.lap === 0 || k.cp) { k.lap++; k.cp = 0; if (k.lap > 3 && !k.fin) finishKart(k); else if (k === P1 && k.lap > 1) { lapPop = { t: 90, txt: k.lap === 3 ? "OSTATNIA RUNDA!" : "Runda " + k.lap }; if (k.lap === 3) { say(pick(SAYK.last), 3); playSong(TR.song + "F"); } else tone(880, 880, .15, .06); } } }
  if (k.prevIdx != null && k.prevIdx < NC * .1 && k.idx > NC * .9 && k.lap > 0) k.lap--;
  k.prevIdx = k.idx;
  if (k.fall) { k.fall++; k.v *= .9; if (k.fall < 40) k.z -= 1.2; if (k.fall === 90) { const ci = (k.idx - 6 + NC) % NC, q = CL[ci]; k.x = q.x; k.y = q.y; k.a = q.a; k.idx = ci; k.z = 30; } if (k.fall > 90) k.z = Math.max(0, k.z - 1); if (k.fall > 130) { k.fall = 0; k.z = 0; k.v = 0; } return; }
  if (k.spin > 0) k.spin--; if (k.star > 0) k.star--; if (k.shrink > 0) k.shrink--; if (k.boost > 0) k.boost--;
  const off = Math.abs(L) > roadW + 4;
  let ms = maxSpeed(k); if (off && k.boost <= 0 && k.star <= 0) ms *= .5;
  if (race.phase !== "go") ms = 0;
  const air = k.z > 0;
  if (!air) k.v += (ms - k.v) * (k.v < ms ? .028 * C.ac : .06);
  // Lenken
  const st = k.spin > 0 ? 0 : inp.s;
  if (inp.dPress && !air && k.spin <= 0 && race.phase === "go") { k.hop = 0; k.vh = 1.6; if (Math.abs(st) > .25 && k.v > 2) { k.drift = Math.sign(st); k.dT = 0; } }
  if (k.vh != null) { k.hop += k.vh; k.vh -= .4; if (k.hop <= 0) { k.hop = 0; k.vh = null; } }
  if (k.drift && (!inp.dHeld || k.v < 1.5 || k.spin > 0)) { const b = [0, 34, 70, 110][k.dlvl]; if (b && inp.dHeld === false && k.spin <= 0) { k.boost = Math.max(k.boost, b); k.boostCol = ["", "#5ac8ff", "#ff9a2a", "#d86aff"][k.dlvl]; if (k === P1) tone(400, 1200, .25, .07, "sawtooth"); } k.drift = 0; k.dT = 0; k.dlvl = 0; }
  if (k.drift && k.hop === 0) { k.dT += 1 + Math.abs(st + k.drift) * .5; k.dlvl = k.dT > 210 ? 3 : k.dT > 130 ? 2 : k.dT > 60 ? 1 : 0; if (k === P1 && frame % 6 === 0) noise(.06, .02, 2500); }
  const grip = Math.min(1, k.v / 2.2);
  let turn = k.drift ? (k.drift * .026 + st * .016) : st * .036 * C.hd;
  k.a += turn * grip * (air ? .4 : 1);
  if (k.spin > 0) k.a += .02;
  const slide = k.drift ? -k.drift * k.v * .18 : 0, ca = Math.cos(k.a), sa = Math.sin(k.a);
  k.x += ca * k.v - sa * slide; k.y += sa * k.v + ca * slide;
  // Sprung
  if (air || k.vz) { k.z += k.vz; k.vz -= .3; if (inp.dPress && air && !k.trick && k.vz < 3) { k.trick = 1; if (k === P1) tone(700, 1200, .12, .06); } if (k.z <= 0) { k.z = 0; k.vz = 0; if (k.trick) { k.boost = Math.max(k.boost, 50); k.boostCol = "#ffb02a"; } k.trick = 0; } }
  // Wände / Wasser
  const L2 = lat(k), lim = roadW + TR.off;
  if (Math.abs(L2) > lim && k.z < 2) { if (TR.out === "water") { k.fall = 1; k.drift = 0; k.boost = 0; if (k === P1) say(pick(SAYK.fall), 2); splash(k); }
    else { const c2 = CL[k.idx], pb = Math.abs(L2) - lim + 1.5; k.x -= c2.nx * Math.sign(L2) * pb; k.y -= c2.ny * Math.sign(L2) * pb; const da = Math.atan2(Math.sin(c2.a - k.a), Math.cos(c2.a - k.a)); k.v *= Math.min(.97, 1 - .7 * Math.abs(Math.sin(da))); k.a += da * .3; if (k === P1 && frame - (k.bumpF || 0) > 15) { k.bumpF = frame; noise(.1, .1, 500); shakeT = 5; } } }
  // Turbo-Feld, Rampe
  for (const p of pads) if (Math.abs(((k.idx - p.i + NC + NC / 2) % NC) - NC / 2) < 5 && Math.abs(L2 - p.l) < 22 && !air) { if (k.boost < 40) { k.boost = 50; k.boostCol = "#ffcf3a"; if (k === P1) tone(500, 1400, .3, .07, "sawtooth"); } }
  for (const r of ramps) if (Math.abs(((k.idx - r.i + NC + NC / 2) % NC) - NC / 2) < 4 && !air && k.v > 2.2 && Math.abs(L2) < roadW) { k.vz = 3.6 + k.v * .25; k.z = .1; if (k === P1) noise(.1, .06, 900); }
  // Kisten
  for (const b of boxes) if (b.t <= 0 && (b.x - k.x) ** 2 + (b.y - k.y) ** 2 < 15 ** 2 && k.z < 10) { b.t = 150; burst(b.x, b.y, 8, "#fff"); if (!k.item) { k.item = rollItem(k); k.n = k.item.endsWith("3") ? 3 : 1; k.roul = 60; k.useT = 40 + Math.random() * 200; if (k === P1) tone(700, 700, .05, .04); } }
  for (const o of coinsW) if (o.t <= 0 && (o.x - k.x) ** 2 + (o.y - k.y) ** 2 < 12 ** 2) { o.t = 600; if (k.coins < 10) k.coins++; if (k === P1) sCoinK(); }
  if (k.roul > 0) { k.roul--; if (k === P1 && k.roul % 5 === 0) tone(500 + (k.roul % 10) * 40, 500, .03, .03); if (k.roul === 0) { k.showT = 50; if (ORB[k.item]) k.shield = 3; } }
  if (k.showT > 0) k.showT--;
  if (k.thr && --k.thr.t <= 0) { const t = k.thr; k.thr = null; launch(k, t.it, t.back); }
  if (inp.item && k.item && k.roul <= 0) { if (THROW[k.item] && !inp.now) k.hold = true; else useItem(k, inp.back); }
  if (inp.rel && k.hold) useItem(k, inp.back);
  if (k.hold && (!k.item || k.fall)) k.hold = false;
  // Falsche Richtung
  if (k === P1) { const dot = Math.cos(k.a - c.a); k.wrongT = dot < -.3 && race.phase === "go" ? k.wrongT + 1 : 0; }
}
function splash(k) { for (let i = 0; i < 16; i++) fxs.push({ x: k.x, y: k.y, z: 2, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, vz: 2 + Math.random() * 3, life: 36, col: "#bfe6ff" }); noise(.4, .12, 600); }
function finishKart(k) { k.fin = race.fin.length + 1; race.fin.push(k); k.finTime = race.t; if (k === P1) { race.phase = "fin"; race.finT = 0; lapPop = { t: 200, txt: k.fin === 1 ? "ZWYCIĘSTWO!" : "META! " + k.fin + ". miejsce" }; say(pick(k.fin <= 2 ? SAYK.win : SAYK.lose), 3); song = null; [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, f, .16, .06, "square", i * .1)); } }
let lapPop = null;
function aiInput(k) { const look = Math.min(30, 10 + Math.round(k.v * 3)), c = CL[(k.idx + look) % NC], lane = k.lane * TR.w * (1 - Math.min(1, Math.abs(CL[k.idx].curve) * 1.5));
  const tx = c.x + c.nx * lane, ty = c.y + c.ny * lane; let da = Math.atan2(ty - k.y, tx - k.x) - k.a; da = Math.atan2(Math.sin(da), Math.cos(da));
  let s = Math.max(-1, Math.min(1, da * 3)); if (frame % 240 === (k.place * 37) % 240) k.lane = (Math.random() - .5) * .9;
  const curve = CL[(k.idx + 20) % NC].curve, inp = { s, dPress: false, dHeld: !!k.drift, item: false };
  if (!k.drift && Math.abs(curve) > .5 && k.v > 2.6 && Math.random() < .04 * (opt.diff + 1)) { inp.dPress = true; inp.dHeld = true; inp.s = Math.sign(curve); }
  if (k.drift && (Math.abs(curve) < .2 || k.dT > 60 + opt.diff * 50)) inp.dHeld = false;
  if (k.item && k.roul <= 0) { k.useT--; const thr = THROW[k.item], behind = karts.some(o => o !== k && o.place === k.place + 1 && dist2(o, k) < 70 ** 2);
    if (thr && !k.hold && opt.diff > 0 && Math.random() < .5) { inp.item = true; return inp; }
    if (k.useT <= 0 || (behind && Math.random() < .03)) { if (thr) { if (!k.hold) inp.item = true; inp.rel = true; inp.back = behind && k.item !== "kawa" ? true : k.item === "ogorek" ? Math.random() < .7 : false; } else { inp.item = true; inp.now = true; } } }
  return inp; }
function updShotsK() {
  for (const sh of shots) { sh.life--; if (sh.arm > 0) sh.arm--;
    if (sh.zv !== undefined) { sh.z += sh.zv; sh.zv -= .35; if (sh.z <= sh.z0) { sh.z = sh.z0; delete sh.zv; } }
    if (sh.fly) { sh.x += sh.vx; sh.y += sh.vy; sh.z += sh.vz; sh.vz -= .25; if (sh.z <= 0) { sh.z = 0; sh.fly = 0; sh.vx = sh.vy = 0; sh.arm = 0; noise(.05, .04, 1200); } continue; }
    if (sh.t === "pierog") { sh.x += sh.vx; sh.y += sh.vy; sh.idx = nearest(sh); const c = CL[sh.idx], L = (sh.x - c.x) * c.nx + (sh.y - c.y) * c.ny, lim = TR.w + TR.off - 4;
      if (Math.abs(L) > lim) { if (TR.out === "water" && Math.abs(L) > lim + 6) { sh.life = 0; continue; } const dn = sh.vx * c.nx + sh.vy * c.ny; sh.vx -= 2 * dn * c.nx; sh.vy -= 2 * dn * c.ny; sh.x -= c.nx * Math.sign(L) * 4; sh.y -= c.ny * Math.sign(L) * 4; tone(300, 200, .05, .03); } }
    else if (sh.t === "kawa" || sh.t === "bobr") { const T2 = sh.tgt; if (!T2 || T2.fin) { sh.t === "kawa" ? sh.life = Math.min(sh.life, 60) : 0; }
      const near = T2 && dist2(sh, T2) < (sh.t === "bobr" ? 140 : 110) ** 2; let tx, ty;
      if (near) { tx = T2.x; ty = T2.y; } else { sh.idx = nearest(sh); const c = CL[(sh.idx + 8) % NC]; tx = c.x; ty = c.y; }
      const a = Math.atan2(ty - sh.y, tx - sh.x); sh.x += Math.cos(a) * sh.sp; sh.y += Math.sin(a) * sh.sp; sh.a = a;
      if (sh.t === "bobr" && T2 && dist2(sh, T2) < 16 ** 2) { sh.life = 0; boom(sh.x, sh.y); continue; } }
    let blk = false; if (sh.t !== "bobr") for (const k of karts) if (k.hold && k.item && k !== sh.own && dist2(sh, { x: k.x - Math.cos(k.a) * 14, y: k.y - Math.sin(k.a) * 14 }) < 11 ** 2) { sh.life = 0; burst(sh.x, sh.y, 8, "#fff6d0"); tone(400, 200, .08, .05); k.n--; if (k.n <= 0) { k.item = null; k.hold = false; k.shield = 0; } else if (k.shield) k.shield = k.n; blk = true; break; } if (blk) continue;
    for (const k of karts) { if (k === sh.own && (sh.t !== "ogorek" || sh.arm > 0)) continue; if (sh.t === "bobr") continue; if (k.z > 8) continue;
      if (dist2(k, sh) < (sh.t === "ogorek" ? 11 : 13) ** 2) { hitKart(k, false); sh.life = 0; if (k !== P1 && sh.own === P1) { tone(880, 1320, .15, .05); } break; } }
    for (const o of shots) if (o !== sh && o.life > 0 && sh.life > 0 && o.t !== "bobr" && sh.t !== "bobr" && dist2(o, sh) < 12 ** 2 && (o.own !== sh.own)) { o.life = 0; sh.life = 0; burst(o.x, o.y, 8, "#fff6d0"); }
  }
  shots = shots.filter(s => s.life > 0);
}
function boom(x, y) { for (const k of karts) if (dist2(k, { x, y }) < 50 ** 2) hitKart(k, true); for (let i = 0; i < 30; i++) fxs.push({ x, y, z: 6, vx: (Math.random() - .5) * 5, vy: (Math.random() - .5) * 5, vz: 1 + Math.random() * 4, life: 40, col: Math.random() < .5 ? "#ffe45a" : "#ff6a2a" }); noise(.5, .2, 300); tone(150, 40, .5, .14, "sawtooth"); shakeT = 14; }
function rank() { const live = karts.filter(k => !k.fin).sort((a, b) => (b.lap * NC + b.idx) - (a.lap * NC + a.idx)); const all = race.fin.concat(live); all.forEach((k, i) => k.place = i + 1); }
// ---------- Eingabe
const BTK = { left: [12, 298, 104, 64], right: [124, 298, 104, 64], drift: [560, 300, 112, 62], item: [684, 300, 104, 62], pause: [384, 304, 32, 40] };
const held = {}, keys = {}, ptrs = new Map(); let dPrev = false, itemLatch = false, itemRel = false, itemBack = false; const itemY0 = new Map(); let tiltS = 0, tiltOk = false;
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
function keyAt(x, y) { for (const k in BTK) { if (opt.tilt && (k === "left" || k === "right")) continue; const [bx, by, bw, bh] = BTK[k]; if (x > bx - 8 && x < bx + bw + 8 && y > by - 10 && y < by + bh + 10) return k; } if (opt.tilt && y > 150 && x > 420) return x > 560 ? "item" : "drift"; return null; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e); if (mode !== "race" || paused) { tapK(x, y); return; } const k = keyAt(x, y); if (k === "pause") { paused = true; engineOff(); return; } ptrs.set(e.pointerId, k); if (k === "item") { itemLatch = true; itemY0.set(e.pointerId, y); itemBack = false; } });
cv.addEventListener("pointermove", e => { if (!ptrs.has(e.pointerId)) return; const [x, y] = stageXY(e), k = keyAt(x, y), cur = ptrs.get(e.pointerId); if (itemY0.has(e.pointerId)) itemBack = y - itemY0.get(e.pointerId) > 22; if ((cur === "left" || cur === "right") && (k === "left" || k === "right")) ptrs.set(e.pointerId, k); });
const upK = e => { if (itemY0.has(e.pointerId)) { itemY0.delete(e.pointerId); itemRel = true; } ptrs.delete(e.pointerId); }; cv.addEventListener("pointerup", upK); cv.addEventListener("pointercancel", upK);
addEventListener("keydown", e => { ac(); keys[e.key] = 1; if (e.key === "x" && !e.repeat) { itemLatch = true; itemBack = false; } if (mode !== "race" && (e.key === "Enter" || e.key === " ")) tapK(400, 200); if (e.key === "Escape") window.pjBack(); });
addEventListener("keyup", e => { delete keys[e.key]; if (e.key === "x") itemRel = true; });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
addEventListener("devicemotion", e => { const gr = e.accelerationIncludingGravity; if (!gr || gr.y == null) return; tiltOk = true; let ang = (screen.orientation && screen.orientation.angle) || window.orientation || 90; if (ang < 0) ang += 360; let v = gr.y / 9.81 * (ang === 270 ? -1 : 1) * (isIOS ? -1 : 1) * (opt.inv ? -1 : 1); tiltS = v; });
function askTilt() { try { if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().catch(() => { }); } catch (e) { } }
function playerInput() { const h = {}; for (const v of ptrs.values()) if (v) h[v] = true;
  let s = 0; if (opt.tilt) { const t = tiltS; s = Math.abs(t) < .06 ? 0 : Math.max(-1, Math.min(1, (t - Math.sign(t) * .06) / .38)); } else s = (h.right ? 1 : 0) - (h.left ? 1 : 0);
  if (keys.ArrowLeft || keys.a) s = -1; if (keys.ArrowRight || keys.d) s = 1;
  const dHeld = !!(h.drift || keys.c || keys[" "] || keys.Shift), dPress = dHeld && !dPrev; dPrev = dHeld; const item = itemLatch, rel = itemRel && !item; itemLatch = false; if (rel) itemRel = false; const back = itemBack || !!(keys.ArrowDown || keys.s); if (rel) itemBack = false; held.l = s < -.3; held.r = s > .3; held.d = dHeld; held.i = !!h.item;
  return { s, dHeld, dPress, item, rel, back }; }
// ---------- Motor-Ton
let eng = null;
function engineOn() { const a = ac(); if (!a || eng) return; const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 600; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start(); eng = { o, o2, g }; }
function engineOff() { if (eng) { try { eng.g.gain.value = 0; eng.o.stop(); eng.o2.stop(); } catch (e) { } eng = null; } }
function engineTick() { if (!eng || !AC) return; const v = P1 ? P1.v : 0, f = 55 + v * 22 + (P1 && P1.boost > 0 ? 30 : 0); eng.o.frequency.setTargetAtTime(f, AC.currentTime, .05); eng.o2.frequency.setTargetAtTime(f * .5, AC.currentTime, .05); eng.g.gain.setTargetAtTime(paused || mode !== "race" ? 0 : .035, AC.currentTime, .1); }
SONGS.wieseF = Object.assign({}, SONGS.wiese, { bpm: 240 }); SONGS.kanalF = Object.assign({}, SONGS.kanal, { bpm: 220 }); SONGS.dammF = Object.assign({}, SONGS.damm, { bpm: 240 });
// ---------- Update
function updateK() {
  frame++; modeT++; if (bubble) { bubble.t--; if (bubble.t <= 0) bubble = null; } engineTick();
  if (mode !== "race" || paused) return;
  race.t++; if (shakeT > 0) shakeT--; if (lapPop) { lapPop.t--; if (lapPop.t <= 0) lapPop = null; }
  for (const b of boxes) if (b.t > 0) b.t--; for (const o of coinsW) if (o.t > 0) o.t--;
  const inp = playerInput();
  if (race.phase === "count") { race.cnt--; const sec = Math.ceil(race.cnt / 60); if (race.cnt % 60 === 0 && race.cnt > 0) tone(sec === 1 ? 660 : 440, sec === 1 ? 660 : 440, .2, .08); if (race.cnt <= 0) { race.phase = "go"; tone(880, 880, .5, .1); playSong(TR.song); }
    if (inp.dPress) { if (race.cnt > 120) race.startHit = -1; else if (race.cnt <= 60 && race.cnt > 20 && race.startHit === 0) race.startHit = 1; }
    if (race.cnt <= 0) { if (race.startHit === 1) { P1.boost = 70; P1.boostCol = "#ffb02a"; lapPop = { t: 60, txt: "TURBO START!" }; say("Jazda!", 2); } else if (race.startHit === -1) { P1.spin = 50; lapPop = { t: 60, txt: "Za wcześnie!" }; } for (const k of karts) if (k.ai && Math.random() < .3 + opt.diff * .15) { k.boost = 50; k.boostCol = "#ffb02a"; } }
    inp.dPress = false; }
  for (const k of karts) physicsK(k, k === P1 && !window.__autoP1 ? inp : aiInput(k));
  // Kart gegen Kart
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) { const a = karts[i], b = karts[j]; if (a.fall || b.fall || Math.abs(a.z - b.z) > 6) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 13 && d > 0) { const p = (13 - d) / 2; a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p;
    if (a.star > 0 && b.star <= 0) hitKart(b, true); else if (b.star > 0 && a.star <= 0) hitKart(a, true); else if (a.shrink > 0 && b.shrink <= 0) hitKart(a, false); else if (b.shrink > 0 && a.shrink <= 0) hitKart(b, false); else if ((a === P1 || b === P1) && frame - (P1.bumpF || 0) > 12) { P1.bumpF = frame; noise(.08, .07, 600); } } }
  for (const k of karts) { if (k.fall || dist2(k, cam) > 420 ** 2) continue; const ca = Math.cos(k.a), sa = Math.sin(k.a), off = Math.abs(lat(k)) > TR.w + 4;
    if (frame % (k.boost > 0 ? 2 : 4) === 0) for (const sd of [-1.5, 1.5]) smoke.push({ x: k.x - ca * 10.4 - sa * sd, y: k.y - sa * 10.4 + ca * sd, z: 4 + k.z, vx: -ca * .35 + (Math.random() - .5) * .2, vy: -sa * .35 + (Math.random() - .5) * .2, vz: .12, r: .8, life: 34, max: 34, col: k.boost > 0 ? "90,90,100" : "235,235,240", a: k.boost > 0 ? .5 : .38 });
    if ((off || k.drift) && k.v > 1.5 && frame % 3 === 0) for (const sd of [-6.9, 6.9]) smoke.push({ x: k.x - ca * 7 - sa * sd, y: k.y - sa * 7 + ca * sd, z: 1, vx: -ca * .4 + (Math.random() - .5) * .5, vy: -sa * .4 + (Math.random() - .5) * .5, vz: .15, r: 1.2, life: 26, max: 26, col: off ? (TR.th === "laka" ? "190,160,110" : "210,200,180") : "230,230,235", a: .45 }); }
  for (const m of smoke) { m.x += m.vx; m.y += m.vy; m.z += m.vz; m.r += .09; m.life--; } smoke = smoke.filter(m => m.life > 0); if (smoke.length > 400) smoke.splice(0, smoke.length - 400);
  updShotsK(); rank();
  for (const f of fxs) { if (f.t === "flash") { f.life--; continue; } f.x += f.vx; f.y += f.vy; f.z += f.vz; f.vz -= .2; if (f.z < 0) f.z = 0; f.life--; } fxs = fxs.filter(f => f.life > 0);
  // Überholen kommentieren
  if (race.phase === "go") { if (P1.place < (P1.lastPlace || 9) && race.t > 120 && Math.random() < .3) say(pick(SAYK.over), 1); P1.lastPlace = P1.place; if (P1.wrongT === 60) say(pick(SAYK.wrong), 2); }
  // Kamera
  const back = 40, ta = P1.a + (P1.drift ? -P1.drift * .25 : 0); let da = Math.atan2(Math.sin(ta - cam.a), Math.cos(ta - cam.a)); cam.a += da * (P1.fall ? .02 : .12);
  const tx = P1.x - Math.cos(cam.a) * back, ty = P1.y - Math.sin(cam.a) * back; cam.x += (tx - cam.x) * .35; cam.y += (ty - cam.y) * .35; cam.h = 21 + P1.z * .25;
  if (race.phase === "fin") { race.finT++; if (race.finT > 300 || karts.every(k => k.fin)) endRace(); }
}
function endRace() { const order = race.fin.concat(karts.filter(k => !k.fin).sort((a, b) => a.place - b.place)); const pts = [10, 8, 6, 4, 2, 1];
  if (cup) { order.forEach((k, i) => { cup.pts[k.C.id] = (cup.pts[k.C.id] || 0) + pts[i]; }); cup.last = order.map(k => k.C.id); cup.order = [...order].reverse().map(k => k.C.id); }
  race.result = order; mode = "result"; modeT = 0; engineOff(); playSong("menu"); }
// ---------- Zeichnen
let gImg = null, gU32 = null, gC = null;
function drawGround() {
  if (!gC) { gC = mkC(RW, RH); gImg = gC.getContext("2d").createImageData(RW, RH); gU32 = new Uint32Array(gImg.data.buffer); }
  const ca = Math.cos(cam.a), sa = Math.sin(cam.a), rx = -sa, ry = ca, out = TEX_OUT, T2 = tex;
  for (let j = 0; j < RH; j++) { const yy = (j + .5) * GH / RH, z = cam.h * FOC / yy, half = 400 * z / FOC; let x = cam.x + ca * z - rx * half, y = cam.y + sa * z - ry * half; const dx = rx * 2 * half / RW, dy = ry * 2 * half / RW; let o = j * RW;
    const stp = 2 * half / RW; let T3 = T2, S3 = TS, sh = 1; if (stp > 3.2) { T3 = tex2; S3 = TS >> 2; sh = .25; } else if (stp > 1.6) { T3 = tex1; S3 = TS >> 1; sh = .5; }
    x *= sh; y *= sh; const ddx = dx * sh, ddy = dy * sh;
    for (let i = 0; i < RW; i++) { const tx = x | 0, ty = y | 0; gU32[o++] = (tx >= 0 && ty >= 0 && tx < S3 && ty < S3) ? T3[ty * S3 + tx] : out; x += ddx; y += ddy; } }
  gC.getContext("2d").putImageData(gImg, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(gC, 0, HOR, W, GH);
  const th = THC[TR.th]; const hz = c.createLinearGradient(0, HOR, 0, HOR + 46); hz.addColorStop(0, th.haze); hz.addColorStop(1, th.haze + "00"); c.fillStyle = hz; c.fillRect(0, HOR, W, 46);
  if (TR.night) { c.fillStyle = "rgba(10,10,40,.28)"; c.fillRect(0, HOR, W, GH); }
}
function project(x, y) { const dx = x - cam.x, dy = y - cam.y, ca = Math.cos(cam.a), sa = Math.sin(cam.a), fz = dx * ca + dy * sa, sx = -dx * sa + dy * ca; if (fz < 3) return null; const sc = FOC / fz; return { x: 400 + sx * sc, y: HOR + cam.h * sc, s: sc, fz }; }
function drawWorldK() {
  const off = (((-cam.a / TAU) * 2400) % 2400 + 2400) % 2400; c.drawImage(panC, off - 2400, 0, 2400, HOR); c.drawImage(panC, off, 0, 2400, HOR);
  drawGround();
  const list = [];
  for (const d of decos) { const p = project(d.x, d.y); if (p && p.fz < 1100 && p.x > -200 && p.x < 1000) list.push({ p, f: () => { const [w, h] = DSZ[d.k]; c.drawImage(decoC(d.k), p.x - w * p.s / 2, p.y - h * p.s, w * p.s, h * p.s); } }); }
  for (const b of boxes) if (b.t <= 0) { const p = project(b.x, b.y); if (p && p.fz < 900) list.push({ p, f: () => drawCrate(c, p.x, p.y - (3 + Math.sin(frame * .1 + b.x) * 1.5) * p.s, p.s, frame * .05 + b.x) }); }
  for (const o of coinsW) if (o.t <= 0) { const p = project(o.x, o.y); if (p && p.fz < 700) list.push({ p, f: () => drawCoin(c, p.x, p.y - 6 * p.s, p.s * .9, frame * .1 + o.x) }); }
  for (const sh of shots) { const p = project(sh.x, sh.y); if (!p || p.fz > 900) continue; list.push({ p, f: () => { const y = p.y - (sh.z + 3) * p.s;
    if (sh.t === "pierog" && sh.skin) { c.save(); c.translate(p.x, y); c.scale(p.s * .85, p.s * .85); drawCup(c, 0, 0, frame * .2); c.restore(); } else if (sh.t === "pierog") drawPierog(c, p.x, y, p.s * .8, frame * .3); else if (sh.t === "ogorek") drawCucumber(c, p.x, p.y - (2 + sh.z) * p.s, p.s * .8, frame * .02); else if (sh.t === "kawa") { c.save(); c.translate(p.x, y); c.scale(p.s * .85, p.s * .85); drawCup(c, 0, 0, frame * .2); c.restore(); } else if (sh.t === "bobr") drawBeaver(c, p.x, y - Math.abs(Math.sin(frame * .3)) * 4 * p.s, p.s * .6, 0); } }); }
  for (const k of karts) { const p = project(k.x, k.y); if (!p || p.fz > 1000) continue; list.push({ p, f: () => drawKart(c, k, k.a - cam.a, p.s, p.x, p.y), k }); }
  for (const f of fxs) { if (f.t === "flash") continue; const p = project(f.x, f.y); if (!p) continue; list.push({ p, f: () => { c.globalAlpha = Math.min(1, f.life / 15); c.fillStyle = f.col; ell(c, p.x, p.y - f.z * p.s, 1.4 * p.s, 1.4 * p.s); c.fill(); c.globalAlpha = 1; } }); }
  for (const m of smoke) { const p = project(m.x, m.y); if (!p || p.fz > 500) continue; list.push({ p: { fz: p.fz + .5 }, f: () => { c.fillStyle = "rgba(" + m.col + "," + (m.a * m.life / m.max) + ")"; ell(c, p.x, p.y - m.z * p.s, m.r * p.s, m.r * p.s * .9); c.fill(); } }); }
  list.sort((a, b) => b.p.fz - a.p.fz); for (const it of list) it.f();
  if (P1.fall > 40 && P1.fall < 130) { const p = project(P1.x, P1.y); if (p) drawPigeon(p.x, p.y - (P1.z + 22) * p.s, p.s); }
  if (fxs.some(f => f.t === "flash")) { c.fillStyle = "rgba(140,200,80,.35)"; c.fillRect(0, 0, W, WH); }
}
function drawPigeon(x, y, s) { c.save(); c.translate(x, y); c.scale(s * .8, s * .8); const fl = Math.sin(frame * .5) * 4; ell(c, 0, 0, 7, 5); c.fillStyle = "#9a9ab0"; c.fill(); c.strokeStyle = OL; c.lineWidth = .6; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 3, -2); c.lineTo(sd * 13, -4 - fl); c.lineTo(sd * 6, 2); c.closePath(); c.fillStyle = "#b8b8c8"; c.fill(); c.stroke(); } ell(c, 0, -6, 3.4, 3.4); c.fillStyle = "#7a7a96"; c.fill(); c.stroke(); c.fillStyle = "#ffb02a"; c.beginPath(); c.moveTo(-1, -5); c.lineTo(0, -2.6); c.lineTo(1, -5); c.fill(); c.strokeStyle = "#ccc"; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 16); c.stroke(); c.restore(); }
function txtK(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pillK(x, y, w, h, r, fill, stroke = OL, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
const ITEMLIST = ["pierog", "ogorek", "kielbasa", "kawa", "paczek", "bobr", "pups", "pierog3", "ogorek3", "kawa3"];
function hudK() {
  pillK(10, 8, 70, 60, 14, "rgba(255,255,255,.88)", OL, 3); c.save(); c.beginPath(); c.roundRect(10, 8, 70, 60, 14); c.clip();
  if (P1.item) { const it = P1.roul > 0 ? ITEMLIST[(P1.roul >> 2) % ITEMLIST.length] : P1.item; drawIcon(c, it.replace("3", P1.roul > 0 ? "3" : "") === it ? it : it, 45, 38, 1.9); if (P1.n > 1 && P1.roul <= 0) txtK("×" + P1.n, 70, 58, 13, "#fff"); }
  c.restore();
  const pl = P1.place, suf = "."; txtK(pl + suf, 760, 255, pl === 1 ? 54 : 46, ["#ffe45a", "#e0e0f0", "#e8a868", "#fff"][Math.min(3, pl - 1)], "right", "#a8141e");
  txtK("Runda " + Math.max(1, Math.min(3, P1.lap)) + "/3", 92, 22, 18, "#fff", "left"); drawCoin(c, 100, 50, 2, 0); txtK("× " + P1.coins, 114, 50, 17, "#ffe8a0", "left");
  const tt = race.t / 60; txtK(Math.floor(tt / 60) + ":" + String(Math.floor(tt % 60)).padStart(2, "0"), 92, 76, 13, "#fff", "left");
  // Minikarte
  c.globalAlpha = .9; c.drawImage(mapC, 676, 8, 116, 116); c.globalAlpha = 1; for (const k of karts) { const x = 676 + k.x / TS * 116, y = 8 + k.y / TS * 116; c.beginPath(); c.arc(x, y, k === P1 ? 5 : 3.6, 0, TAU); c.fillStyle = k.C.kart[k === P1 ? 1 : 0]; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.5; c.stroke(); }
  // Platzliste
  const order = karts.slice().sort((a, b) => a.place - b.place); order.forEach((k, i) => { const y = 140 + i * 17; pillK(706, y - 7, 86, 15, 7, k === P1 ? "rgba(255,228,90,.9)" : "rgba(42,29,42,.55)", null); txtK((i + 1) + " " + k.C.name.split(" ")[0], 712, y + .5, 10, k === P1 ? OL : "#fff", "left", null); });
  if (P1.dlvl > 0 && P1.drift) txtK(["", "TURBO!", "SUPER TURBO!", "ULTRA TURBO!"][P1.dlvl], 400, 200, 16, ["", "#5ac8ff", "#ff9a2a", "#d86aff"][P1.dlvl]);
  if (race.phase === "count") { const n = Math.ceil(race.cnt / 60); const s = 1 + (race.cnt % 60) / 60 * .6; c.save(); c.translate(400, 120); c.scale(s, s); txtK(n > 3 ? "" : String(n), 0, 0, 80, "#ffe45a", "center", "#a8141e"); c.restore(); if (race.cnt > 180) txtK("Trzymaj Drift przy „2” = turbo start!", 400, 190, 16); }
  else if (race.t < 60 + 240 && race.phase === "go") { txtK("START!", 400, 120, 70, "#7ad04a", "center", "#1a5a1a"); }
  if (lapPop) txtK(lapPop.txt, 400, 160, 40, "#ffe45a", "center", "#a8141e");
  if (P1.wrongT > 50 && frame % 40 < 28) txtK("⟲ ZŁY KIERUNEK!", 400, 210, 30, "#ff5a5a");
  if (bubble) { const who = bubble.who === "h" ? "Hubert" : ""; c.font = "900 14px system-ui, Arial"; const tw = c.measureText(bubble.txt).width + 20; pillK(400 - tw / 2, 236, tw, 24, 12, "#fff", OL, 2); c.fillStyle = /kurw|pierdol|BÓBR/i.test(bubble.txt) ? "#e0202e" : OL; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bubble.txt, 400, 248.5); }
}
function controlsK() {
  c.fillStyle = lgr(c, 0, WH, 0, H, ["#e0202e", "#a8141e"]); c.fillRect(0, WH, W, H - WH); c.fillStyle = "#fff"; c.fillRect(0, WH, W, 4);
  const btn = (k, icon, label, on, col) => { const [x, y, w, h] = BTK[k], dy = on ? 3 : 0; if (!on) pillK(x, y + 4, w, h, 18, "rgba(0,0,0,.35)", null); pillK(x, y + dy, w, h, 18, lgr(c, 0, y, 0, y + h, on ? ["#fff3a0", "#ffc83a"] : col || ["#ffffff", "#e0d8e8"]), OL, 2.5); txtK(icon, x + w / 2, y + dy + h / 2 - (label ? 8 : 0), label ? 22 : 28, OL, "center", null); if (label) txtK(label, x + w / 2, y + dy + h / 2 + 15, 12, OL, "center", null); };
  if (!opt.tilt) { btn("left", "◀", "", held.l); btn("right", "▶", "", held.r); } else { txtK("📱 Przechyl telefon, aby skręcać", 140, 330, 14, "#fff", "center", "#7a0a14"); if (!tiltOk) txtK("(czujnik nie działa – włącz przyciski w menu)", 140, 352, 10, "#ffe45a", "center", null); }
  btn("drift", "↯", "Drift / skok", held.d, P1 && P1.dlvl ? ["#fff", ["", "#9ae0ff", "#ffc07a", "#e8a8ff"][P1.dlvl]] : null);
  if (P1 && P1.hold) { pillK(310, 262, 180, 26, 12, "rgba(0,0,0,.55)", null); txtK("puść = do przodu • ⬇ = do tyłu", 400, 275, 10, "#fff", "center", null); }
  btn("item", "🎁", "Przedmiot", held.i, P1 && P1.item && P1.roul <= 0 ? ["#d8ff9a", "#6ac83a"] : null);
  pillK(BTK.pause[0], BTK.pause[1], BTK.pause[2], BTK.pause[3], 10, "rgba(255,255,255,.9)", OL, 2); txtK("II", 400, 325, 14, OL, "center", null);
  txtK("HUBERT KART", 400, 356, 11, "rgba(255,255,255,.8)", "center", null);
}
function drawRaceK() { c.save(); if (shakeT) c.translate((Math.random() - .5) * shakeT, (Math.random() - .5) * shakeT * .5); c.beginPath(); c.rect(0, 0, W, WH); c.clip(); drawWorldK(); c.restore(); hudK(); controlsK();
  if (paused) { c.fillStyle = "rgba(20,12,20,.85)"; c.fillRect(0, 0, W, H); txtK("Pauza", 400, 60, 40); ["▶ Dalej", "↺ Od nowa", "⬅ Menu"].forEach((l, i) => { pillK(290, 110 + i * 56, 220, 46, 23, "#fff"); txtK(l, 400, 133 + i * 56, 19, OL, "center", null); });
    txtK("Drift: trzymaj przy skręcie → iskry → puść = turbo  •  Na rampie: Drift = trik", 400, 290, 13, "#ffe45a"); } }
// ---------- Menüs
function bgMenu() { if (!panC) { buildTrack(0); } c.drawImage(panC, -(frame * .4 % 2400), 0, 2400, HOR * 3.1); c.drawImage(panC, 2400 - (frame * .4 % 2400), 0, 2400, HOR * 3.1); c.fillStyle = "rgba(20,12,30,.35)"; c.fillRect(0, 0, W, H); }
function portraitK(id, x, y, s, va = .5) { const k = mkKartDummy(id); drawKart(c, k, va, s, x, y); }
function mkKartDummy(id) { return { C: CH[id], z: 0, hop: 0, spin: 0, star: 0, shrink: 0, boost: 0, drift: 0, dlvl: 0, shield: 0 }; }
let menuBtns = [];
function mbtn(id, x, y, w, h, label, col = "#fff", tc = OL, size = 20) { menuBtns.push({ id, x, y, w, h }); pillK(x, y, w, h, h / 2, col); txtK(label, x + w / 2, y + h / 2 + 1, size, tc, "center", null); }
function drawTitleK() { bgMenu(); menuBtns = [];
  txtK("HUBERT", 400, 46, 58, "#fff", "center", "#a8141e"); txtK("KART", 400, 98, 50, "#ffe45a", "center", "#a8141e");
  portraitK("h", 160, 270, 7, -2.4 + Math.sin(frame * .02) * .3); portraitK("t", 640, 270, 5.5, 2.5); portraitK("m", 560, 300, 4.5, 2.8);
  mbtn("cup", 300, 140, 200, 46, "🏆 Puchar Pierogów", "#ffe45a", OL, 18); mbtn("single", 300, 194, 200, 42, "🏁 Jeden wyścig"); mbtn("opt", 300, 244, 200, 42, "⚙ Ustawienia");
  mbtn("back", 12, 10, 110, 40, "⬅ Menu", "#fff", OL, 17); txtK("Najlepszy puchar: " + (opt.best ? opt.best + ". miejsce" : "–"), 400, 330, 14); txtK("Drift = turbo • Skrzynki = przedmioty • 3 rundy", 400, 352, 12, "#ffe45a", "center", null); }
function drawOptK() { bgMenu(); menuBtns = []; txtK("Ustawienia", 400, 46, 40, "#fff", "center", "#a8141e");
  mbtn("steer", 220, 90, 360, 48, "Sterowanie: " + (opt.tilt ? "📱 przechylanie" : "◀ ▶ przyciski"), "#fff", OL, 19);
  mbtn("inv", 220, 148, 360, 44, "Odwróć przechylanie: " + (opt.inv ? "tak" : "nie"), opt.tilt ? "#fff" : "#bbb", OL, 17);
  mbtn("diff", 220, 202, 360, 48, "Trudność: " + ["Łatwo", "Średnio", "Trudno"][opt.diff], "#fff", OL, 19);
  mbtn("done", 300, 268, 200, 46, "✔ Gotowe", "#ffe45a"); if (opt.tilt) txtK("Przechyl: " + (tiltOk ? (tiltS > .1 ? "→ prawo" : tiltS < -.1 ? "← lewo" : "prosto") : "brak czujnika"), 400, 335, 15, "#fff"); }
function drawSelK() { bgMenu(); menuBtns = []; txtK("Wybierz kierowcę", 400, 34, 32, "#fff", "center", "#a8141e");
  ROSTER.forEach((id, i) => { const x = 85 + i * 126, y = 200, on = i === sel.ch; menuBtns.push({ id: "ch" + i, x: x - 58, y: 70, w: 116, h: 190 }); pillK(x - 58, 70, 116, 190, 18, on ? "rgba(255,228,90,.85)" : "rgba(255,255,255,.25)", on ? OL : null, 3);
    portraitK(id, x, y + 12, on ? 5 : 4.4, on ? Math.PI + Math.sin(frame * .03) * .8 : Math.PI - .5); txtK(CH[id].name, x, 248, 13, on ? OL : "#fff", "center", on ? null : OL); });
  const C = CH[ROSTER[sel.ch]], bar = (l, v, y) => { txtK(l, 250, y, 13, "#fff", "right"); pillK(260, y - 6, 160, 12, 6, "rgba(0,0,0,.4)", null); pillK(260, y - 6, 160 * Math.min(1, (v - .85) / .25), 12, 6, "#ffe45a", null); };
  bar("Prędkość", C.sp, 280); bar("Przyspieszenie", C.ac, 298); bar("Skręt", C.hd, 316);
  mbtn("go", 520, 278, 180, 50, sel.cup ? "Dalej ▶" : "Wybierz trasę ▶", "#7ad04a", "#fff", 20); mbtn("back2", 12, 10, 110, 40, "⬅", "#fff", OL, 20); }
function drawTrackSel() { bgMenu(); menuBtns = []; txtK("Wybierz trasę", 400, 34, 32, "#fff", "center", "#a8141e");
  TRACKS.forEach((t, i) => { const x = 30 + i * 190; menuBtns.push({ id: "tr" + i, x, y: 80, w: 170, h: 190 }); pillK(x, 80, 170, 190, 18, i === sel.track ? "#ffe45a" : "rgba(255,255,255,.85)"); const th = THC[t.th]; c.save(); c.translate(x + 85, 160); c.beginPath(); const sc = 120 / 2048; t.pts.forEach(([px, py], j) => c.lineTo((px - 1024) * sc, (py - 1024) * sc)); c.closePath(); c.strokeStyle = th.road; c.lineWidth = 9; c.lineJoin = "round"; c.stroke(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); c.restore(); txtK(t.name, x + 85, 250, 15, OL, "center", null); });
  mbtn("race", 300, 290, 200, 48, "🏁 Start!", "#7ad04a", "#fff"); mbtn("back3", 12, 10, 110, 40, "⬅", "#fff", OL, 20); }
function drawResult() { bgMenu(); menuBtns = []; const r = race.result; txtK(cup ? "Wyścig " + (cup.i + 1) + " z 4: " + TR.name : TR.name, 400, 30, 24, "#fff", "center", "#a8141e");
  const rows = cup ? Object.keys(cup.pts).sort((a, b) => cup.pts[b] - cup.pts[a]) : r.map(k => k.C.id), pts = [10, 8, 6, 4, 2, 1];
  rows.forEach((id, i) => { const y = 70 + i * 34, me = id === ROSTER[sel.ch]; pillK(170, y, 460, 28, 14, me ? "#ffe45a" : "rgba(255,255,255,.85)"); txtK((i + 1) + ".", 196, y + 15, 17, OL, "center", null); portraitK(id, 236, y + 26, 1.5, Math.PI); txtK(CH[id].name, 262, y + 15, 16, OL, "left", null);
    if (cup) { const ri = cup.last.indexOf(id); txtK("+" + pts[ri], 520, y + 15, 15, "#3a8a2a", "right", null); txtK(String(cup.pts[id]), 610, y + 15, 18, OL, "right", null); } });
  mbtn("next", 300, 290, 200, 48, cup ? (cup.i < 3 ? "Następny wyścig ▶" : "Ceremonia 🏆") : "Menu", "#7ad04a", "#fff", 18); if (!cup) mbtn("again", 520, 290, 160, 48, "↺ Jeszcze raz", "#fff", OL, 16); }
function drawPodium() { bgMenu(); menuBtns = []; const rows = Object.keys(cup.pts).sort((a, b) => cup.pts[b] - cup.pts[a]), me = rows.indexOf(ROSTER[sel.ch]) + 1;
  txtK("PUCHAR PIEROGÓW", 400, 36, 36, "#ffe45a", "center", "#a8141e");
  for (const [i, x, h] of [[1, 260, 70], [0, 400, 110], [2, 540, 50]]) { if (!rows[i]) continue; pillK(x - 60, 280 - h, 120, h, 6, ["#ffd23a", "#d8d8e8", "#e8a868"][i]); txtK(String(i + 1), x, 280 - h / 2, 30, "#fff"); portraitK(rows[i], x, 280 - h, 5, Math.PI + Math.sin(frame * .05 + i) * .3); }
  c.save(); c.translate(400, 100); c.scale(1.6, 1.6); c.fillStyle = lgr(c, 0, -20, 0, 20, ["#fff3a0", "#ffc82a", "#c8901a"]); c.beginPath(); c.moveTo(-14, -18); c.lineTo(14, -18); c.quadraticCurveTo(14, 4, 0, 6); c.quadraticCurveTo(-14, 4, -14, -18); c.fill(); c.strokeStyle = OL; c.lineWidth = 1.5; c.stroke(); c.fillRect(-3, 6, 6, 8); c.fillRect(-9, 14, 18, 4); drawPierog(c, 0, -7, 1, 0); c.restore();
  txtK(me === 1 ? "Hubert jest mistrzem kierownicy!" : "Twoje miejsce: " + me + ".", 400, 300, 20); mbtn("menu", 300, 316, 200, 44, "Menu", "#fff", OL, 18); }
function tapK(x, y) {
  if (paused) { if (x > 290 && x < 510) { if (y > 110 && y < 156) { paused = false; engineOn(); } else if (y > 166 && y < 212) { paused = false; startRace(race.ti); } else if (y > 222 && y < 268) { paused = false; mode = "title"; engineOff(); playSong("menu"); } } return; }
  const b = menuBtns.find(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h); if (!b) return; tone(700, 900, .06, .05); const id = b.id;
  if (id === "back") { location.href = "index.html"; return; }
  if (id === "cup") { sel.cup = true; mode = "sel"; } else if (id === "single") { sel.cup = false; mode = "sel"; } else if (id === "opt") mode = "opt";
  else if (id === "steer") { opt.tilt = !opt.tilt; if (opt.tilt) askTilt(); saveOpt(); } else if (id === "inv") { opt.inv = !opt.inv; saveOpt(); } else if (id === "diff") { opt.diff = (opt.diff + 1) % 3; saveOpt(); } else if (id === "done") mode = "title";
  else if (id.startsWith("ch")) { sel.ch = +id.slice(2); const C = CH[ROSTER[sel.ch]]; if (C.id === "h") say("Dawaj!", 2); else if (C.lines) say(pick(C.lines.win), 2, C.voice); }
  else if (id === "go") { if (opt.tilt) askTilt(); if (sel.cup) { cup = { i: 0, pts: {}, order: null, last: [] }; ROSTER.forEach(r => cup.pts[r] = 0); startRace(0); } else mode = "track"; }
  else if (id.startsWith("tr")) sel.track = +id.slice(2); else if (id === "race") { cup = null; startRace(sel.track); }
  else if (id === "back2") mode = "title"; else if (id === "back3") mode = "sel";
  else if (id === "next") { if (cup) { if (cup.i < 3) { cup.i++; startRace(cup.i); } else { mode = "podium"; const rows = Object.keys(cup.pts).sort((a, b) => cup.pts[b] - cup.pts[a]), me = rows.indexOf(ROSTER[sel.ch]) + 1; if (!opt.best || me < opt.best) { opt.best = me; saveOpt(); } say(me === 1 ? "Polska gurom!" : "Następnym razem!", 3); } } else mode = "title"; }
  else if (id === "again") startRace(race.ti); else if (id === "menu") { cup = null; mode = "title"; }
}
window.pjBack = () => { if (mode === "race") { paused = !paused; if (paused) engineOff(); else engineOn(); return true; } if (mode === "title") { location.href = "index.html"; return true; } mode = "title"; return true; };
window.pjPause = () => { if (mode === "race") { paused = true; engineOff(); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) window.pjPause(); });
function renderK() { c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
  if (mode === "race") drawRaceK(); else if (mode === "title") drawTitleK(); else if (mode === "opt") drawOptK(); else if (mode === "sel") drawSelK(); else if (mode === "track") drawTrackSel(); else if (mode === "result") drawResult(); else if (mode === "podium") drawPodium(); }
let lastK = performance.now(), accK = 0;
function loopK(now) { accK += Math.min(100, now - lastK); lastK = now; let n = 0; while (accK >= 1000 / 60 && n < 4) { updateK(); accK -= 1000 / 60; n++; } if (n === 4) accK = 0; musicTick(); renderK(); requestAnimationFrame(loopK); }
playSong("menu"); requestAnimationFrame(loopK);
window.__k = { get karts() { return karts; }, get P1() { return P1; }, get race() { return race; }, get mode() { return mode; }, set mode(v) { mode = v; }, startRace, sel, opt, keys, get NC() { return NC; }, tap: tapK, step(n) { for (let i = 0; i < n; i++) updateK(); } };
