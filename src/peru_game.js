// ================= Mario w Świątyni (Tempel-Flucht) =================
const PI = Math.PI, TAU = PI * 2;
let frame = 0;
// ---------- Figuren
const MSKIN = "#b87a4c", MSKIN2 = "#94603a", MHAIR = "#1c1410";
function limb(g, x0, y0, x1, y1, w, col) { g.lineCap = "round"; g.strokeStyle = OL; g.lineWidth = w + 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
function shoe(g, x, y, s, sole) { ell(g, x, y, 4.2 * s, 2.6); g.fillStyle = "#f4f4f4"; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); if (sole) { ell(g, x, y + .6, 3.4 * s, 1.6); g.fillStyle = "#d0362a"; g.fill(); } }
// Mario Yarama: klein, blaues PERÚ-Shirt, kurze weiße Hose, hinten am Oberkopf kahl
function drawMario(g, x, y, s, o = {}) {
  const view = o.view || "back", t = o.t || 0, pose = o.pose || "run";
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  if (!o.noShadow) { ell(g, 0, 0, 13, 3.6); g.fillStyle = "rgba(0,0,0,.28)"; g.fill(); }
  let lift = 0; if (pose === "jump") lift = o.lift || 0; g.translate(0, -lift);
  const sw = pose === "run" ? Math.sin(t) : pose === "jump" ? .6 : 0, bob = pose === "run" ? Math.abs(Math.cos(t)) * 1.6 : 0;
  if (pose === "slide") { g.restore(); drawMarioSlide(g, x, y, s, o); return; }
  if (pose === "fall") g.rotate(o.rot || 0);
  g.translate(0, -bob);
  // Beine
  const hipY = -12, legL = 9;
  for (const sd of [-1, 1]) { const ph = sw * sd, fy = pose === "run" ? -Math.max(0, ph) * 5 : pose === "jump" ? (sd < 0 ? -6 : -1) : 0, fx = sd * 4.4;
    limb(g, sd * 3.4, hipY, fx, -2.5 + fy, 5.2, MSKIN); }
  for (const sd of [-1, 1]) { const ph = sw * sd, fy = pose === "run" ? -Math.max(0, ph) * 5 : pose === "jump" ? (sd < 0 ? -6 : -1) : 0; shoe(g, sd * 4.6, -1.6 + fy, 1, view === "back" && (ph > .2 || pose === "jump")); }
  g.translate(0, 3);
  // Hose (kurz, weiß)
  g.beginPath(); g.moveTo(-7.6, -24); g.lineTo(7.6, -24); g.lineTo(8.4, -13.5); g.lineTo(.8, -13); g.lineTo(0, -16.5); g.lineTo(-.8, -13); g.lineTo(-8.4, -13.5); g.closePath();
  g.fillStyle = lgr(g, -8, 0, 8, 0, ["#ffffff", "#f2f2f6", "#d4d6e0"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  g.strokeStyle = "rgba(120,120,150,.5)"; g.lineWidth = .6; g.beginPath(); g.moveTo(0, -23); g.lineTo(0, -17); g.stroke();
  // Arme hinter dem Körper (Rückansicht: Arme schwingen)
  const armSw = pose === "run" ? Math.sin(t + PI) : pose === "jump" ? -1 : 0;
  const arm = (sd) => { const ph = armSw * sd, hx = sd * (12 + (pose === "jump" ? 3 : 0)), hy = pose === "jump" ? -46 : -24 - ph * 4; limb(g, sd * 8, -35, hx, hy, 4.4, MSKIN); ell(g, hx, hy, 2.6, 2.6); g.fillStyle = MSKIN; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke();
    // Ärmel
    ell(g, sd * 8.6, -35.5, 3.6, 3.2, sd * .6); g.fillStyle = "#2462c8"; g.fill(); g.stroke(); };
  arm(-1); arm(1);
  // T-Shirt blau
  g.beginPath(); g.moveTo(-8.6, -39); g.quadraticCurveTo(0, -41.5, 8.6, -39); g.lineTo(9.4, -24); g.quadraticCurveTo(0, -22, -9.4, -24); g.closePath();
  g.fillStyle = lgr(g, -9, 0, 9, 0, ["#3a7ee8", "#2a6ad8", "#1a4ea8"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  // Kragen + Schrift
  if (view === "front") { g.beginPath(); g.moveTo(-3.6, -39.8); g.quadraticCurveTo(0, -36.4, 3.6, -39.8); g.strokeStyle = "#ffffff"; g.lineWidth = 1.1; g.stroke(); }
  // rot-weißer Streifen (Peru) quer
  g.save(); g.beginPath(); g.moveTo(-8.6, -39); g.quadraticCurveTo(0, -41.5, 8.6, -39); g.lineTo(9.4, -24); g.quadraticCurveTo(0, -22, -9.4, -24); g.closePath(); g.clip();
  g.fillStyle = "#e0202e"; g.fillRect(-12, -27.4, 24, 1.6); g.fillStyle = "#fff"; g.fillRect(-12, -25.8, 24, 1.1); g.restore();
  g.fillStyle = "#ffffff"; g.font = "900 6.2px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeStyle = "#163c88"; g.lineWidth = 1.2; g.strokeText("PERÚ", 0, view === "front" ? -32.4 : -33); g.fillText("PERÚ", 0, view === "front" ? -32.4 : -33);
  // Hals
  ell(g, 0, -41, 3.2, 2); g.fillStyle = MSKIN2; g.fill();
  // Kopf
  drawMarioHead(g, 0, -50, view, o);
  g.restore();
}
function drawMarioHead(g, x, y, view, o = {}) { g.save(); g.translate(x, y); const R = 10.5;
  // Ohren
  for (const sd of [-1, 1]) { ell(g, sd * 10.2, 1, 2.4, 3.2); g.fillStyle = MSKIN; g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke(); ell(g, sd * 10.4, 1.2, 1, 1.7); g.fillStyle = MSKIN2; g.fill(); }
  // Kopfform (etwas breiter)
  ell(g, 0, 0, R, R * 1.02); g.fillStyle = rgr(g, -3, -4, 1, 0, 0, R * 1.2, ["#cc8c5a", MSKIN, "#9a643c"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  if (view === "back") {
    // Haare: Seiten + Hinterkopf, oben hinten kahl
    g.save(); ell(g, 0, 0, R, R * 1.02); g.clip();
    g.fillStyle = MHAIR; g.beginPath(); g.moveTo(-R - 1, -2); g.quadraticCurveTo(-R + 1, -8, -6.5, -6.2); g.quadraticCurveTo(0, -1.8, 6.5, -6.2); g.quadraticCurveTo(R - 1, -8, R + 1, -2); g.lineTo(R + 1, R + 2); g.lineTo(-R - 1, R + 2); g.closePath(); g.fill();
    // Haar-Struktur
    g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = .5; for (let i = -7; i <= 7; i += 3.5) { g.beginPath(); g.moveTo(i, -2 + Math.abs(i) * -.2); g.lineTo(i * 1.05, 9); g.stroke(); }
    // Nackenansatz
    g.fillStyle = MSKIN2; g.beginPath(); g.moveTo(-4.5, R); g.quadraticCurveTo(0, 6.5, 4.5, R); g.fill();
    // kahle Stelle mit Glanz
    ell(g, 0, -6.2, 6.4, 4.2); g.fillStyle = rgr(g, -1.5, -8, .5, 0, -6, 7, ["#e0a878", "#c48858", "#b27a4c"]); g.fill();
    ell(g, -1.8, -8.2, 2.4, 1.1, -.3); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    g.restore();
    ell(g, 0, 0, R, R * 1.02); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  } else {
    // Vorderansicht: Haare an den Seiten, Stirn hoch, oben dünn
    g.save(); ell(g, 0, 0, R, R * 1.02); g.clip();
    g.fillStyle = MHAIR; g.beginPath(); g.moveTo(-R - 1, 4); g.lineTo(-R - 1, -6); g.quadraticCurveTo(-8, -9.5, -5.5, -8.4); g.quadraticCurveTo(-7.6, -4, -8.4, 1.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(R + 1, 4); g.lineTo(R + 1, -6); g.quadraticCurveTo(8, -9.5, 5.5, -8.4); g.quadraticCurveTo(7.6, -4, 8.4, 1.4); g.closePath(); g.fill();
    g.globalAlpha = .55; g.beginPath(); g.moveTo(-5.5, -8.4); g.quadraticCurveTo(0, -11.4, 5.5, -8.4); g.quadraticCurveTo(0, -10, -5.5, -8.4); g.fill(); g.globalAlpha = 1;
    ell(g, -2.6, -6.4, 3, 1.2, -.2); g.fillStyle = "rgba(255,255,255,.28)"; g.fill();
    g.restore(); ell(g, 0, 0, R, R * 1.02); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
    const ex = o.look || 0;
    // Augenbrauen
    g.strokeStyle = MHAIR; g.lineWidth = 1.5; g.lineCap = "round"; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(ex + sd * 1.6, -3.6 - (o.scared ? 1 : 0)); g.quadraticCurveTo(ex + sd * 3.8, -4.8 - (o.scared ? 1.2 : 0), ex + sd * 6, -3.6 + (o.scared ? -.4 : 0)); g.stroke(); }
    // Augen (mandelförmig, dunkel)
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(ex + sd * 1.8, -1.2); g.quadraticCurveTo(ex + sd * 3.8, -2.9, ex + sd * 5.8, -1.3); g.quadraticCurveTo(ex + sd * 3.8, -.1, ex + sd * 1.8, -1.2); g.fillStyle = "#fff"; g.fill();
      ell(g, ex + sd * 3.8 + (o.scared ? 0 : .2), -1.4, 1.15, 1.15); g.fillStyle = "#2a1a10"; g.fill(); ell(g, ex + sd * 3.5, -1.8, .4, .4); g.fillStyle = "#fff"; g.fill();
      g.strokeStyle = OL; g.lineWidth = .7; g.beginPath(); g.moveTo(ex + sd * 1.8, -1.2); g.quadraticCurveTo(ex + sd * 3.8, -2.9, ex + sd * 5.8, -1.3); g.stroke(); }
    // Wangen
    for (const sd of [-1, 1]) { ell(g, ex + sd * 6, 3.2, 2.2, 1.3); g.fillStyle = "rgba(210,90,70,.28)"; g.fill(); }
    // Nase (breit)
    g.fillStyle = MSKIN2; g.beginPath(); g.moveTo(ex - .6, -.6); g.quadraticCurveTo(ex - 2.8, 2.8, ex - 2.4, 3.5); g.quadraticCurveTo(ex, 4.6, ex + 2.4, 3.5); g.quadraticCurveTo(ex + 2.8, 2.8, ex + .6, -.6); g.fill();
    for (const sd of [-1, 1]) { ell(g, ex + sd * 1.1, 3.6, .6, .4); g.fillStyle = "#5a3018"; g.fill(); }
    // Mund
    if (o.scared) { ell(g, ex, 6.8, 2.2, 2.4); g.fillStyle = "#5a1a14"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
    else { g.beginPath(); g.moveTo(ex - 4.2, 5.4); g.quadraticCurveTo(ex, 9.6, ex + 4.2, 5.4); g.quadraticCurveTo(ex, 6.6, ex - 4.2, 5.4); g.fillStyle = "#6a1e18"; g.fill(); g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(ex - 4, 5, 8, 1.6); g.restore(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
  }
  g.restore(); }
function drawMarioSlide(g, x, y, s, o) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; ell(g, 0, 0, 16, 3.6); g.fillStyle = "rgba(0,0,0,.28)"; g.fill();
  // Rutschen auf dem Hosenboden, Rückansicht, Arme zur Seite
  for (const sd of [-1, 1]) { limb(g, sd * 8, -17, sd * 17, -8, 4.2, MSKIN); ell(g, sd * 17, -8, 2.4, 2.4); g.fillStyle = MSKIN; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
  g.beginPath(); g.moveTo(-9, -9); g.lineTo(9, -9); g.lineTo(10, -1); g.quadraticCurveTo(0, 1.5, -10, -1); g.closePath(); g.fillStyle = lgr(g, -10, 0, 10, 0, ["#ffffff", "#f2f2f6", "#d4d6e0"]); g.fill(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  g.beginPath(); g.moveTo(-8.6, -26); g.quadraticCurveTo(0, -28.5, 8.6, -26); g.lineTo(9.4, -9); g.quadraticCurveTo(0, -7.5, -9.4, -9); g.closePath(); g.fillStyle = lgr(g, -9, 0, 9, 0, ["#3a7ee8", "#2a6ad8", "#1a4ea8"]); g.fill(); g.stroke();
  g.fillStyle = "#e0202e"; g.fillRect(-9, -13, 18, 1.5); g.fillStyle = "#fff"; g.font = "900 6px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#163c88"; g.lineWidth = 1.2; g.strokeText("PERÚ", 0, -19); g.fillText("PERÚ", 0, -19);
  g.save(); g.translate(0, -33); g.scale(.82, .82); drawMarioHead(g, 0, 0, "back"); g.restore();
  // Staubwolke
  g.fillStyle = "rgba(230,210,170,.6)"; for (let i = 0; i < 4; i++) { ell(g, -14 + i * 9, -1 - (frame + i * 3) % 6, 4.5, 3); g.fill(); }
  g.restore(); }
// ---------- Meerschweinchen (Cuy)
const CUYC = [["#e8a050", "#fff4e4", "#6a3a1a"], ["#f4efe6", "#c8783a", "#3a2a20"], ["#5a3a24", "#f4e4c8", "#e8a050"], ["#d8b48a", "#ffffff", "#8a5a32"]];
function drawCuy(g, x, y, s, o = {}) { const view = o.view || "front", t = o.t || 0, cc = CUYC[(o.c || 0) % CUYC.length], king = o.king;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  if (!o.noShadow) { ell(g, 0, 0, 13, 3.4); g.fillStyle = "rgba(0,0,0,.25)"; g.fill(); }
  const hop = Math.abs(Math.sin(t)) * 2.4; g.translate(0, -hop);
  // Füße
  for (const sd of [-1, 1]) { ell(g, sd * 6, -1.2 + (Math.sin(t) * sd > 0 ? -1.2 : 0), 2.6, 1.6); g.fillStyle = "#f0a0a0"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
  // Körper (Fellkugel)
  const body = () => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, r = 1 + (i % 2 ? .06 : 0); g.lineTo(Math.cos(a) * 12.5 * r, -11 + Math.sin(a) * 10.5 * r); } g.closePath(); };
  body(); g.fillStyle = cc[0]; g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = cc[1]; ell(g, view === "back" ? -6 : 5, view === "back" ? -6 : -4, 7, 6.5, .4); g.fill();
  g.fillStyle = cc[2]; ell(g, view === "back" ? 7 : -8, -15, 6, 5, -.3); g.fill();
  g.fillStyle = "rgba(0,0,0,.16)"; ell(g, 4, -2, 13, 6); g.fill(); g.fillStyle = "rgba(255,255,255,.22)"; ell(g, -4, -17, 6, 3.4, -.3); g.fill();
  g.restore(); body(); g.strokeStyle = OL; g.lineWidth = 1; g.stroke();
  // Ohren
  for (const sd of [-1, 1]) { ell(g, sd * 6.4, -20.4, 2.8, 2.2, sd * .4); g.fillStyle = "#f0a8a0"; g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); }
  if (view === "front") {
    const ang = o.angry;
    for (const sd of [-1, 1]) { ell(g, sd * 4.2, -13, 1.9, 2.2); g.fillStyle = "#1a0e0a"; g.fill(); ell(g, sd * 4.2 - .6, -13.8, .6, .6); g.fillStyle = "#fff"; g.fill();
      if (ang) { g.strokeStyle = OL; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sd * 6.6, -17.2); g.lineTo(sd * 2.2, -15.4); g.stroke(); } }
    // Schnauze
    ell(g, 0, -8.6, 4.4, 3); g.fillStyle = "rgba(255,240,225,.85)"; g.fill(); ell(g, 0, -9.8, 1.4, 1); g.fillStyle = "#e07a80"; g.fill();
    g.strokeStyle = OL; g.lineWidth = .7; g.beginPath(); g.moveTo(-1.6, -7.4); g.quadraticCurveTo(0, -6.2, 0, -7.6); g.quadraticCurveTo(0, -6.2, 1.6, -7.4); g.stroke();
    if (ang) { g.fillStyle = "#fff"; g.fillRect(-1, -7.2, 2, 2.2); g.strokeRect(-1, -7.2, 2, 2.2); }
    g.strokeStyle = "rgba(40,20,10,.6)"; g.lineWidth = .4; for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(sd * 3, -8.8 + i * .7); g.lineTo(sd * 9, -9.4 + i * 1.6); g.stroke(); }
  } else {
    // von hinten: Kopf leicht gedreht, ein Auge sichtbar
    const sd = o.look || 1; ell(g, sd * 9, -14.4, 1.4, 1.8); g.fillStyle = "#1a0e0a"; g.fill(); g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath(); g.moveTo(sd * 11, -17.6); g.lineTo(sd * 7.4, -16.6); g.stroke();
  }
  if (king) { // Inka-Krone mit Sonnenscheibe + roter Umhang
    g.save(); g.translate(0, -21.5);
    g.fillStyle = lgr(g, 0, -10, 0, 0, ["#fff2a0", "#ffc82a", "#c88a10"]); g.beginPath(); g.moveTo(-7.5, 0); g.lineTo(-8, -4); for (let i = 0; i <= 6; i++) { const xx = -8 + i * 16 / 6; g.lineTo(xx, i % 2 ? -4 : -8); } g.lineTo(7.5, 0); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = .9; g.stroke();
    ell(g, 0, -10.6, 4.4, 4.4); g.fill(); g.stroke(); g.strokeStyle = "#c88a10"; g.lineWidth = .7; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 4.6, -10.6 + Math.sin(a) * 4.6); g.lineTo(Math.cos(a) * 6.4, -10.6 + Math.sin(a) * 6.4); g.stroke(); }
    if (view === "front") { for (const sd of [-1, 1]) { ell(g, sd * 1.4, -11.2, .5, .6); g.fillStyle = OL; g.fill(); } g.beginPath(); g.arc(0, -10, 1.8, .3, PI - .3); g.strokeStyle = OL; g.lineWidth = .5; g.stroke(); }
    for (const [xx, col] of [[-4.5, "#e0202e"], [0, "#2a9ad8"], [4.5, "#3ac85a"]]) { ell(g, xx, -2, 1, 1); g.fillStyle = col; g.fill(); }
    g.restore(); }
  g.restore(); }
// ---------- Strecke (Pseudo-3D, endlos)
const SEGL = 200, RW = 1600, CAMH = 820, FOC = 400, HY = 132, DRAWN = 120, LANEX = RW * .66, PLZ = 1656;
let segs = [], camZ = 0, camX = 0, camY = 0, CS = null;
function addSeg(type, curve, yy, extra) { const n = segs.length; segs.push(Object.assign({ i: n, z: n * SEGL, type, curve, y: yy, spr: [], obs: [] }, extra || {})); return segs[n]; }
function newCourse(seed) { segs = []; CS = { r: seed || (Date.now() % 100000 + 7), y: 0, blk: 0, last: null }; extendCourse(); }
function crnd() { CS.r = (CS.r * 16807) % 2147483647; return CS.r / 2147483647; }
function extendCourse() { while (segs.length < Math.floor(camZ / SEGL) + DRAWN + 80) genBlock(); }
function genBlock() { const b = CS.blk++, rnd = crnd, diff = Math.min(1, b / 30);
  let theme = b < 2 ? "temple" : ["temple", "temple", "jungle", "jungle", "cliff", "bridge"][rnd() * 6 | 0]; if (theme === CS.last && rnd() < .5) theme = ["temple", "jungle", "cliff", "bridge"][rnd() * 4 | 0]; CS.last = theme;
  const len = theme === "bridge" ? 26 + (rnd() * 14 | 0) : 36 + (rnd() * 30 | 0), cv = b < 1 ? 0 : (rnd() - .5) * 5.5, hill = b < 1 ? 0 : (rnd() - .5) * (theme === "bridge" ? 300 : 1800);
  const y0 = CS.y, start = segs.length;
  for (let i = 0; i < len; i++) { const e = i / len, ease = (1 - Math.cos(e * PI)) / 2; CS.y = y0 + hill * ease; addSeg(theme, cv * Math.sin(e * PI), CS.y); }
  for (let n = start; n < segs.length; n++) { const sg = segs[n];
    if (theme === "temple" && n % 6 === 0) sg.spr.push({ k: "torch", x: -1.02 }, { k: "torch", x: 1.02 });
    if (theme === "jungle") { if (rnd() < .6) sg.spr.push({ k: "palm", x: -1.45 - rnd() * 1.4, v: rnd() }); if (rnd() < .6) sg.spr.push({ k: "palm", x: 1.45 + rnd() * 1.4, v: rnd() }); if (rnd() < .35) sg.spr.push({ k: "fern", x: (rnd() < .5 ? -1 : 1) * (1.15 + rnd() * .3), v: rnd() }); if (rnd() < .05) sg.spr.push({ k: "llama", x: (rnd() < .5 ? -1 : 1) * (1.5 + rnd() * .6), v: rnd() }); }
    if (theme === "cliff") { if (n % 12 === 0 && rnd() < .6) sg.spr.push({ k: "statue", x: (rnd() < .5 ? -1 : 1) * 1.28 }); if (rnd() < .12) sg.spr.push({ k: "rock", x: (rnd() < .5 ? -1 : 1) * (1.12 + rnd() * .2), v: rnd() }); }
    if (theme === "bridge" && n % 3 === 0) sg.spr.push({ k: "post", x: -1.04 }, { k: "post", x: 1.04 }); }
  // Hindernisse
  if (b === 0) { for (let i = 0; i < 8; i++) segs[start + 12 + i * 2].obs.push({ k: "coin", l: 0, h: 200 }); return; }
  const gapN = Math.round(17 - diff * 7); let n = start + 6;
  while (n < segs.length - 6) { const r = rnd(), sg = segs[n]; const free = [-1, 0, 1];
    const canGap = theme === "bridge" || theme === "cliff";
    if (canGap && r < .3) { for (let q = 0; q < 2; q++) segs[n + q].gap = true; for (let q = -2; q <= 3; q++) if (segs[n + q]) segs[n + q].spr = segs[n + q].spr.filter(x => x.k !== "post"); coinArc(n - 3, 0, 8); }
    else if (r < .45) { sg.obs.push({ k: "log", l: 0 }); coinArc(n - 3, [-1, 0, 1][rnd() * 3 | 0], 7); }
    else if (r < .6 && theme !== "bridge") { sg.obs.push({ k: "arch", l: 0 }); for (let q = 0; q < 4; q++) segs[n - 1 + q].obs.push({ k: "coin", l: 0, h: 70 }); }
    else if (r < .82) { const two = rnd() < .25 + diff * .4, a = free.splice(rnd() * 3 | 0, 1)[0]; const kind = theme === "temple" && rnd() < .5 ? "fire" : "idol"; sg.obs.push({ k: kind, l: a }); if (two) sg.obs.push({ k: kind, l: free.splice(rnd() * 2 | 0, 1)[0] }); coinLine(n - 6, free[rnd() * free.length | 0], 6); }
    else { const a = free.splice(rnd() * 3 | 0, 1)[0]; sg.obs.push({ k: "cuy", l: a, c: rnd() * 4 | 0 }); if (rnd() < .5) sg.obs.push({ k: "cuy", l: free.splice(rnd() * 2 | 0, 1)[0], c: rnd() * 4 | 0 }); coinLine(n - 5, free[0], 5); }
    if (rnd() < .07 && segs[n + (gapN >> 1)]) segs[n + (gapN >> 1)].obs.push({ k: "kola", l: [-1, 0, 1][rnd() * 3 | 0] });
    n += gapN + (rnd() * 5 | 0); } }
function coinLine(n0, l, cnt) { for (let i = 0; i < cnt; i++) { const sg = segs[n0 + i]; if (sg && !sg.gap) sg.obs.push({ k: "coin", l, h: 200 }); } }
function coinArc(n0, l, cnt) { for (let i = 0; i < cnt; i++) { const sg = segs[n0 + i]; if (sg) sg.obs.push({ k: "coin", l, h: 200 + Math.sin(i / (cnt - 1) * PI) * 320 }); } }
function groundY(z) { const i = Math.floor(z / SEGL), f = z / SEGL - i, a = segs[i], b = segs[i + 1]; if (!a || !b) return 0; return a.y + (b.y - a.y) * f; }
const fogC = [214, 196, 160];
function fogMix(hex, f) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g2 = n >> 8 & 255, b = n & 255; return "rgb(" + (r + (fogC[0] - r) * f | 0) + "," + (g2 + (fogC[1] - g2) * f | 0) + "," + (b + (fogC[2] - b) * f | 0) + ")"; }
function quad(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
let bgC = null;
function makeBg() { const cv2 = document.createElement("canvas"); cv2.width = 1600 * 2; cv2.height = HY * 2 + 40; const g = cv2.getContext("2d"); g.scale(2, 2); const Wb = 1600;
  g.fillStyle = lgr(g, 0, 0, 0, HY + 20, ["#5aa8e8", "#9ad0f4", "#f4dcb0"]); g.fillRect(0, 0, Wb, HY + 20);
  g.fillStyle = rgr(g, 1100, 40, 4, 1100, 40, 60, ["rgba(255,250,210,1)", "rgba(255,240,170,.5)", "rgba(255,240,170,0)"]); g.fillRect(1020, -20, 160, 120);
  const range = (base, amp, col, snow, seed, step) => { g.beginPath(); g.moveTo(0, HY + 20); let r = seed; const pts = []; for (let x = 0; x <= Wb; x += step) { r = (r * 9301 + 49297) % 233280; const h = base - amp * (.4 + .6 * r / 233280) * (.6 + .4 * Math.sin(x * .004 + seed)); pts.push([x, h]); g.lineTo(x, h); } g.lineTo(Wb, HY + 20); g.closePath(); g.fillStyle = col; g.fill();
    if (snow) { g.fillStyle = "rgba(255,255,255,.9)"; for (let i = 1; i < pts.length - 1; i++) { const [x, h] = pts[i]; if (h < pts[i - 1][1] && h < pts[i + 1][1] && h < base - amp * .55) { g.beginPath(); g.moveTo(x, h); g.lineTo(x - step * .35, h + 12); g.lineTo(x - step * .12, h + 9); g.lineTo(x, h + 13); g.lineTo(x + step * .15, h + 9); g.lineTo(x + step * .35, h + 12); g.closePath(); g.fill(); } } } };
  range(HY - 10, 80, "#8aa0c4", true, 3, 70); range(HY + 4, 55, "#6a8ab0", true, 11, 55);
  const mp = (mx) => { g.fillStyle = "#4a7a5a"; g.beginPath(); g.moveTo(mx - 120, HY + 20); g.quadraticCurveTo(mx - 60, HY - 40, mx - 20, HY - 72); g.quadraticCurveTo(mx, HY - 92, mx + 20, HY - 70); g.quadraticCurveTo(mx + 70, HY - 20, mx + 140, HY + 20); g.closePath(); g.fill();
    g.fillStyle = "#5a8a62"; g.beginPath(); g.moveTo(mx + 40, HY + 20); g.quadraticCurveTo(mx + 90, HY - 18, mx + 150, HY - 22); g.quadraticCurveTo(mx + 220, HY - 10, mx + 260, HY + 20); g.closePath(); g.fill();
    g.strokeStyle = "rgba(200,190,150,.55)"; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(mx + 100 + i * 4, HY - 14 + i * 5); g.lineTo(mx + 200 - i * 3, HY - 14 + i * 5); g.stroke(); }
    g.fillStyle = "#c8b890"; for (let i = 0; i < 8; i++) g.fillRect(mx + 110 + i * 10, HY - 22 - (i % 3) * 2, 7, 5); };
  mp(380); mp(380 + 800);
  for (let i = 0; i < 9; i++) { const cx = i * 190 + 40, cy = 26 + (i * 37 % 40); g.fillStyle = "rgba(255,255,255,.85)"; for (const [dx, dy, r] of [[0, 0, 16], [18, -6, 20], [38, 0, 15], [20, 6, 14]]) { ell(g, cx + dx, cy + dy, r * 1.3, r * .7); g.fill(); } }
  g.fillStyle = lgr(g, 0, HY - 30, 0, HY + 20, ["rgba(244,220,176,0)", "rgba(244,220,176,.9)"]); g.fillRect(0, HY - 30, Wb, 50);
  return cv2; }
let bgOff = 0, condor = { x: 900, y: 50 };
function drawSky(g) { if (!bgC) bgC = makeBg(); const off = ((bgOff % 1600) + 1600) % 1600; g.drawImage(bgC, 0, 0, bgC.width, bgC.height, -off, 0, 1600, HY + 20); g.drawImage(bgC, 0, 0, bgC.width, bgC.height, 1600 - off, 0, 1600, HY + 20);
  // Kondor
  condor.x -= .35; if (condor.x < -60) { condor.x = 900; condor.y = 30 + Math.random() * 50; } const wv = Math.sin(frame * .05) * 4; g.fillStyle = "#2a2028"; g.beginPath(); g.moveTo(condor.x - 22, condor.y - wv); g.quadraticCurveTo(condor.x - 8, condor.y - 4, condor.x, condor.y); g.quadraticCurveTo(condor.x + 8, condor.y - 4, condor.x + 22, condor.y - wv); g.quadraticCurveTo(condor.x + 8, condor.y + 1, condor.x, condor.y + 3); g.quadraticCurveTo(condor.x - 8, condor.y + 1, condor.x - 22, condor.y - wv); g.fill(); g.fillStyle = "#fff"; ell(g, condor.x, condor.y + .5, 2.4, 1.2); g.fill(); }
const TH = {
  temple: { road: ["#c8b48a", "#b8a47a"], edge: "#8a7650", wall: ["#a89870", "#988860"], wallTop: "#5a8a3a", side: "#4a3a28", wallH: 900 },
  jungle: { road: ["#b89a6a", "#a88a5a"], edge: "#6a5a3a", grass: ["#3a8a3a", "#348034"], side: null, wallH: 0 },
  cliff: { road: ["#c0aa80", "#b09a70"], edge: "#8a7650", side: null, wallH: 0 },
  bridge: { road: ["#a8743a", "#8a5a2a"], edge: "#5a3a1a", side: null, wallH: 0 },
};
let PS = null; // Spieler auf dem Schirm
function drawWorld(g, onPlayer) {
  drawSky(g); extendCourse();
  const base = Math.floor(camZ / SEGL), P = [];
  let x = 0, dx = 0; const firstOff = (camZ % SEGL) / SEGL;
  for (let n = 0; n <= DRAWN; n++) { const sg = segs[base + n]; P.push({ sg, xo: x }); x += dx; dx += sg.curve * (n === 0 ? 1 - firstOff : 1); }
  const pr = []; for (let n = 0; n <= DRAWN; n++) { const { sg, xo } = P[n], dz = (base + n) * SEGL - camZ; if (dz < 1) { pr.push(null); continue; } const k = FOC / dz; pr.push({ x: W / 2 + (xo - camX) * k, y: HY + (CAMH + camY - sg.y) * k, k, dz, sg, xo }); }
  g.fillStyle = "#3a4660"; g.fillRect(0, HY, W, H - HY);
  const pzRel = (typeof G !== "undefined" && G ? G.pz : camZ + PLZ), nP = Math.floor(pzRel / SEGL) - base;
  { const a = pr[nP] || pr[nP + 1], b = pr[nP + 1] || a; if (a && b) { const f = pzRel / SEGL - Math.floor(pzRel / SEGL), kk = FOC / (pzRel - camZ); PS = { x: a.x + (b.x - a.x) * f + 0, xo: a.xo + (b.xo - a.xo) * f, y: HY + (CAMH + camY - groundY(pzRel)) * kk, k: kk }; } }
  const items = [];
  for (let n = DRAWN - 1; n >= 0; n--) { const a = pr[n], b = pr[n + 1]; if (!a || !b) { if (n === nP && onPlayer) onPlayer(); continue; } const sg = a.sg, th = TH[sg.type], fog = Math.min(1, Math.max(0, (a.dz - 3000) / 24000)), alt = (sg.i >> 1) % 2;
    const aw = RW * a.k, bw = RW * b.k;
    if (sg.type === "jungle") quad(g, 0, a.y, W, a.y, W, b.y, 0, b.y, fogMix(th.grass[alt], fog));
    else if (sg.type === "cliff" || sg.type === "bridge") { quad(g, 0, a.y, W, a.y, W, b.y, 0, b.y, fogMix(alt ? "#4a5672" : "#465270", fog)); }
    else quad(g, 0, a.y, W, a.y, W, b.y, 0, b.y, fogMix(th.side, fog));
    if (sg.type === "cliff" && a.dz < 20000) { for (const sd of [-1, 1]) { const ex = a.x + sd * aw * 1.1, ebx = b.x + sd * bw * 1.1; quad(g, ex, a.y, ex + sd * aw * .5, a.y + 60 * a.k, ebx + sd * bw * .5, b.y + 60 * b.k, ebx, b.y, fogMix("#7a6a52", fog)); } }
    if (sg.gap) { quad(g, a.x - aw * 1.1, a.y, a.x + aw * 1.1, a.y, b.x + bw * 1.1, b.y, b.x - bw * 1.1, b.y, fogMix("#141018", fog * .5)); }
    else {
      const ew = sg.type === "bridge" ? .04 : .07;
      quad(g, a.x - aw * (1 + ew), a.y, a.x + aw * (1 + ew), a.y, b.x + bw * (1 + ew), b.y, b.x - bw * (1 + ew), b.y, fogMix(th.edge, fog));
      quad(g, a.x - aw, a.y, a.x + aw, a.y, b.x + bw, b.y, b.x - bw, b.y, fogMix(th.road[alt], fog));
      if (sg.type === "bridge") { g.strokeStyle = fogMix("#4a2a10", fog); g.lineWidth = Math.max(.5, 12 * a.k); g.beginPath(); g.moveTo(a.x - aw, a.y); g.lineTo(a.x + aw, a.y); g.stroke(); }
      else if (a.dz < 9000) { g.strokeStyle = "rgba(70,50,30," + (.35 * (1 - fog)) + ")"; g.lineWidth = Math.max(.4, a.k * 8); g.beginPath(); g.moveTo(a.x - aw, a.y); g.lineTo(a.x + aw, a.y); g.stroke();
        for (let j = 1; j < 6; j++) { const f = -1 + j / 3 + (sg.i % 2 ? 1 / 6 : 0); if (f >= 1) continue; g.beginPath(); g.moveTo(a.x + aw * f, a.y); g.lineTo(b.x + bw * f, b.y); g.stroke(); } }
    }
    if (sg.type === "bridge" && !sg.gap) { g.strokeStyle = fogMix("#c8a060", fog); g.lineWidth = Math.max(.5, 14 * a.k); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(a.x + sd * aw * 1.04, a.y - 380 * a.k); g.lineTo(b.x + sd * bw * 1.04, b.y - 380 * b.k); g.stroke(); } }
    if (th.wallH) { const ah = th.wallH * a.k, bh = th.wallH * b.k, ww = 1.08;
      for (const sd of [-1, 1]) { const ax = a.x + sd * aw * ww, bx = b.x + sd * bw * ww;
        quad(g, ax, a.y, ax, a.y - ah, bx, b.y - bh, bx, b.y, fogMix(th.wall[(sg.i % 4 < 2) ? 0 : 1], fog));
        g.fillStyle = sd < 0 ? "rgba(40,24,10,.16)" : "rgba(255,230,180,.06)"; g.beginPath(); g.moveTo(ax, a.y); g.lineTo(ax, a.y - ah); g.lineTo(bx, b.y - bh); g.lineTo(bx, b.y); g.closePath(); g.fill();
        if (a.dz < 12000) { g.strokeStyle = "rgba(60,44,24," + (.45 * (1 - fog)) + ")"; g.lineWidth = Math.max(.4, a.k * 7); for (let j = 1; j < 6; j++) { const f = j / 6; g.beginPath(); g.moveTo(ax, a.y - ah * f); g.lineTo(bx, b.y - bh * f); g.stroke(); } if (sg.i % 2 === 0) { g.beginPath(); g.moveTo(ax, a.y); g.lineTo(ax, a.y - ah); g.stroke(); } }
        if (sg.i % 7 === 3 && a.dz < 14000) { g.strokeStyle = fogMix("#3a7a2a", fog); g.lineWidth = Math.max(.6, 18 * a.k); g.lineCap = "round"; const vl = (.3 + (sg.i % 3) * .15) * ah; g.beginPath(); g.moveTo(ax, a.y - ah); g.quadraticCurveTo(ax + sd * -6 * a.k, a.y - ah + vl * .5, ax, a.y - ah + vl); g.stroke(); g.fillStyle = fogMix("#4a9a3a", fog); for (let q = 1; q < 5; q++) { ell(g, ax + (q % 2 ? 10 : -10) * a.k, a.y - ah + vl * q / 5, 22 * a.k, 12 * a.k, q); g.fill(); } }
        quad(g, ax, a.y - ah, ax + sd * aw * .06, a.y - ah * 1.04, bx + sd * bw * .06, b.y - bh * 1.04, bx, b.y - bh, fogMix(th.wallTop, fog));
        if (sg.i % 24 === 12 && a.dz < 16000) items.push({ dz: a.dz - 1, f: () => drawGlyph(g, ax + sd * -aw * .02, a.y - ah * .55, a.k * 120, sd, fog) }); } }
    if (n === nP && onPlayer) { items.sort((p, q) => q.dz - p.dz); for (const it of items) it.f(); items.length = 0; onPlayer(); }
    if (a.dz > 520) for (const sp of sg.spr) items.push({ dz: a.dz, f: () => drawProp(g, sp, a.x + sp.x * aw, a.y, a.k, fog) });
    if (a.dz > PLZ - 260 || !onPlayer) for (const ob of sg.obs) items.push({ dz: a.dz - .5, f: () => drawObs(g, ob, a.x, a.y, aw, a.k, fog) });
    items.sort((p, q) => q.dz - p.dz); for (const it of items) it.f(); items.length = 0;
  }
  return pr; }
function drawGlyph(g, x, y, s, sd, fog) { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.globalAlpha = 1 - fog; rr(g, -26, -26, 52, 52, 4); g.fillStyle = "#8a7a52"; g.fill(); g.strokeStyle = "#5a4a2a"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#5a4a2a"; g.fillRect(-14, -10, 9, 7); g.fillRect(5, -10, 9, 7); g.fillRect(-10, 6, 20, 5); g.fillRect(-3, -3, 6, 9); g.restore(); }
function drawProp(g, sp, x, y, k, fog) { g.save(); g.globalAlpha = 1; const s = k;
  if (sp.k === "torch") { const h = 520 * s; g.fillStyle = fogMix("#5a3a1a", fog); g.fillRect(x - 14 * s, y - h, 28 * s, h * .25); const fl = 1 + Math.sin(frame * .3 + x) * .12; g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,160,40," + (.5 * (1 - fog)) + ")"; ell(g, x, y - h - 30 * s, 90 * s * fl, 110 * s * fl); g.fill(); g.globalCompositeOperation = "source-over"; g.fillStyle = "#ffcf3a"; ell(g, x, y - h - 26 * s, 26 * s * fl, 50 * s * fl); g.fill(); g.fillStyle = "#fff4b0"; ell(g, x, y - h - 18 * s, 12 * s, 22 * s); g.fill(); }
  else if (sp.k === "palm") { const h = (1300 + sp.v * 700) * s; g.strokeStyle = fogMix("#7a5a32", fog); g.lineWidth = 60 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 120 * s, y - h * .5, x + 60 * s, y - h); g.stroke();
    g.fillStyle = fogMix(sp.v > .5 ? "#2a7a2a" : "#3a8a30", fog); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + sp.v; g.save(); g.translate(x + 60 * s, y - h); g.rotate(a); ell(g, 260 * s, 30 * s, 280 * s, 60 * s, .25); g.fill(); g.restore(); } }
  else if (sp.k === "fern") { g.fillStyle = fogMix("#2a6a2a", fog); for (let i = 0; i < 5; i++) { ell(g, x + (i - 2) * 70 * s, y - 120 * s, 70 * s, 160 * s, (i - 2) * .4); g.fill(); } }
  else if (sp.k === "statue") { const h = 1100 * s; g.fillStyle = fogMix("#8a8270", fog); rr(g, x - 160 * s, y - h, 320 * s, h, 30 * s); g.fill(); g.fillStyle = fogMix("#5a5446", fog); g.fillRect(x - 100 * s, y - h * .75, 70 * s, 60 * s); g.fillRect(x + 30 * s, y - h * .75, 70 * s, 60 * s); g.fillRect(x - 90 * s, y - h * .45, 180 * s, 50 * s); g.fillRect(x - 40 * s, y - h * .65, 80 * s, 160 * s); }
  else if (sp.k === "rock") { const r = (160 + sp.v * 160) * s; g.fillStyle = fogMix("#8a7a62", fog); ell(g, x, y - r * .5, r, r * .6); g.fill(); g.fillStyle = fogMix("#a8987a", fog); ell(g, x - r * .3, y - r * .7, r * .5, r * .25); g.fill(); }
  else if (sp.k === "llama") { const q = s * 9, sd = sp.x < 0 ? 1 : -1; g.save(); g.translate(x, y); g.scale(q * sd, q); g.lineJoin = "round"; g.strokeStyle = OL; g.lineWidth = 1.2;
    for (const lx of [-10, -6, 6, 10]) { g.fillStyle = fogMix("#e8dcc8", fog); g.fillRect(lx - 1.4, -14, 2.8, 14); g.strokeRect(lx - 1.4, -14, 2.8, 14); }
    ell(g, 0, -18, 15, 8); g.fillStyle = fogMix("#f4ead8", fog); g.fill(); g.stroke(); g.fillStyle = fogMix("#e0202e", fog); rr(g, -8, -26, 14, 6, 2); g.fill();
    g.beginPath(); g.moveTo(10, -22); g.lineTo(13, -40); g.lineTo(19, -40); g.lineTo(17, -20); g.closePath(); g.fillStyle = fogMix("#f4ead8", fog); g.fill(); g.stroke(); ell(g, 18, -42, 6, 4); g.fill(); g.stroke();
    for (const ex of [13, 16]) { g.beginPath(); g.moveTo(ex, -45); g.lineTo(ex + 1, -50); g.lineTo(ex + 2.4, -45); g.fill(); g.stroke(); } ell(g, 20, -43, .9, .9); g.fillStyle = OL; g.fill(); g.restore(); }
  else if (sp.k === "post") { const h = 420 * s; g.fillStyle = fogMix("#6a4420", fog); g.fillRect(x - 16 * s, y - h, 32 * s, h); g.strokeStyle = fogMix("#c8a060", fog); g.lineWidth = Math.max(.5, 10 * s); g.beginPath(); g.moveTo(x, y - h * .9); g.lineTo(x, y - h * .3); g.stroke(); }
  g.restore(); }
function drawObs(g, ob, cx, y, aw, k, fog) { const lx = cx + ob.l * aw * .66;
  if (ob.k === "log") { const h = 170 * k; g.fillStyle = fogMix("#7a4a22", fog); rr(g, cx - aw, y - h, aw * 2, h, h / 2); g.fill(); g.strokeStyle = OL; g.lineWidth = Math.max(.5, 6 * k); g.stroke(); g.fillStyle = fogMix("#c89060", fog); ell(g, cx - aw + h / 2, y - h / 2, h * .32, h * .42); g.fill(); ell(g, cx + aw - h / 2, y - h / 2, h * .32, h * .42); g.fill(); g.strokeStyle = fogMix("#5a3010", fog); g.lineWidth = Math.max(.4, 4 * k); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(cx - aw + i * aw * .4, y - h * .8); g.lineTo(cx - aw + i * aw * .4 + 40 * k, y - h * .3); g.stroke(); } }
  else if (ob.k === "arch") { const h = 900 * k, bh = 300 * k; g.fillStyle = fogMix("#9a8a62", fog); g.fillRect(cx - aw * 1.08, y - h, aw * 2.16, bh); g.strokeStyle = OL; g.lineWidth = Math.max(.5, 6 * k); g.strokeRect(cx - aw * 1.08, y - h, aw * 2.16, bh);
    g.fillStyle = fogMix("#5a4a2a", fog); for (let i = 0; i < 7; i++) g.fillRect(cx - aw * .9 + i * aw * .28, y - h + bh * .3, aw * .14, bh * .4); g.strokeStyle = fogMix("#3a7a2a", fog); g.lineWidth = Math.max(.6, 14 * k); for (let i = 0; i < 9; i++) { const vx = cx - aw + i * aw * .25; g.beginPath(); g.moveTo(vx, y - h + bh); g.quadraticCurveTo(vx + 20 * k, y - h + bh * 1.5, vx, y - h + bh * (1.6 + (i % 3) * .3)); g.stroke(); } }
  else if (ob.k === "idol") { const w = aw * .26, h = 700 * k; g.fillStyle = fogMix("#8a7a5a", fog); rr(g, lx - w, y - h, w * 2, h, 20 * k); g.fill(); g.strokeStyle = OL; g.lineWidth = Math.max(.5, 6 * k); g.stroke(); g.fillStyle = fogMix("#4a3a20", fog); g.fillRect(lx - w * .6, y - h * .78, w * .4, h * .1); g.fillRect(lx + w * .2, y - h * .78, w * .4, h * .1); g.fillRect(lx - w * .5, y - h * .5, w, h * .08); g.fillStyle = "#3ac8c8"; ell(g, lx - w * .4, y - h * .73, w * .12, h * .03); g.fill(); ell(g, lx + w * .4, y - h * .73, w * .12, h * .03); g.fill(); }
  else if (ob.k === "fire") { const w = aw * .3; for (let i = 0; i < 5; i++) { const fx = lx + (i - 2) * w * .4, fh = (260 + 80 * Math.sin(frame * .4 + i * 2)) * k; g.fillStyle = "rgba(255,90,20,.9)"; ell(g, fx, y - fh / 2, w * .22, fh / 2); g.fill(); g.fillStyle = "rgba(255,210,60,.95)"; ell(g, fx, y - fh * .35, w * .12, fh * .3); g.fill(); } g.fillStyle = fogMix("#3a3a3a", fog); g.fillRect(lx - w, y - 30 * k, w * 2, 30 * k); }
  else if (ob.k === "cuy") drawCuy(g, lx, y, k * 13, { view: "front", t: frame * .3 + ob.l, c: ob.c, angry: 1 });
  else if (ob.k === "coin") { if (ob.got) return; const s = k * 70, yy = y - (ob.h || 200) * k - Math.sin(frame * .1 + ob.l) * 20 * k; const w = Math.abs(Math.cos(frame * .08 + ob.l * 2)); ell(g, lx, yy, s * Math.max(.2, w), s); g.fillStyle = lgr(g, 0, yy - s, 0, yy + s, ["#fff6b0", "#ffc82a", "#c88a10"]); g.fill(); g.strokeStyle = OL; g.lineWidth = Math.max(.5, 5 * k); g.stroke(); if (w > .5) { g.fillStyle = "#b8760a"; star5(g, lx, yy, s * .5, s * .22, 0); g.fill(); } }
  else if (ob.k === "kola") { const s = k * 9; g.save(); g.translate(lx, y - 260 * k + Math.sin(frame * .12) * 20 * k); g.scale(s, s); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,230,80,.35)"; ell(g, 0, -10, 18, 18); g.fill(); g.globalCompositeOperation = "source-over";
    rr(g, -5, -24, 10, 24, 3); g.fillStyle = lgr(g, -5, 0, 5, 0, ["#ffe45a", "#ffd02a", "#d8a010"]); g.fill(); g.strokeStyle = OL; g.lineWidth = .8; g.stroke(); g.fillStyle = "#2a5ad8"; g.fillRect(-5, -15, 10, 6); g.fillStyle = "#fff"; g.font = "900 3px Arial"; g.textAlign = "center"; g.fillText("INKA", 0, -11.6); g.fillStyle = "#e0202e"; g.fillRect(-2, -28, 4, 4); g.restore(); }
}
// ---------- Sprüche (spanische Stimme für Mario)
const LINES_E = {
  start: /*e*/ ["¡Vamos, causa!", "¡Corre, corre!", "¡No me van a comer!"],
  coin: /*e*/ ["¡Chévere!", "¡Oro, oro!", "¡Bacán!", "¡Qué rico!"],
  hurt: /*e*/ ["¡Asu mare!", "¡Ay, mamita!", "¡Uy, uy, uy!"],
  kola: /*e*/ ["¡Inca Kola, pe!", "¡Ahora sí, causa!"],
  caught: /*e*/ ["¡No me coman!", "¡Ayúdenme!", "¡Asu, me atraparon!"],
  fall: /*e*/ ["¡Ayayayay!"],
  king: /*e*/ ["¡Atrápenlo!", "¡Venganza!", "¡Por mis primos!"],
  far: /*e*/ ["¡Mil metros, pe!", "¡Sigo corriendo, causa!", "¡Chau, cuyes!"],
};
function sayM(list, prio = 1) { const b0 = bubble; say(pick(list), prio, "e"); if (bubble && bubble !== b0) bubble.king = false; }
function sayK() { const b0 = bubble; say(pick(LINES_E.king), 3, "e"); if (bubble && bubble !== b0) bubble.king = true; }
const sSqueak = () => { tone(1400, 2200, .08, .05, "triangle"); tone(1800, 1300, .1, .04, "triangle", .08); };
// ---------- Musik: Panflöte, Charango, Bombo (eigene Melodie)
const ANDES = { bpm: 152, mel: [69, 0, 72, 74, 76, 0, 76, 74, 72, 74, 76, 0, 74, 72, 69, 0, 67, 0, 69, 72, 74, 0, 74, 72, 69, 72, 67, 0, 69, 0, 0, 0,
  76, 0, 79, 81, 84, 0, 81, 79, 76, 79, 81, 0, 79, 76, 74, 0, 76, 0, 74, 72, 74, 0, 72, 69, 67, 69, 72, 0, 69, 0, 0, 0], bass: [45, 45, 43, 45, 48, 43, 40, 45] };
const CHORD = { 45: [12, 15, 19], 43: [12, 16, 19], 48: [12, 16, 19], 40: [12, 15, 19] };
let mStep = 0, mNext = 0, mOn = false, mFast = false;
function startMusic() { mOn = true; mStep = 0; if (AC) mNext = AC.currentTime + .05; }
function musicPE() { if (!AC || !musicOn || !mOn) return; const sp = 60 / (ANDES.bpm * (mFast ? 1.3 : 1)) / 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  if (mNext < AC.currentTime - .5) mNext = AC.currentTime + .05;
  while (mNext < AC.currentTime + .15) { const L = ANDES.mel.length, n = ANDES.mel[mStep % L], when = mNext - AC.currentTime;
    if (n) { const long = !ANDES.mel[(mStep + 1) % L], d = sp * (long ? 1.9 : 1.1); tone(hz(n), hz(n) * .995, d, .055, "sine", when); tone(hz(n) * 2, hz(n) * 2, d * .8, .009, "triangle", when); noise(.05, .012, 5000, when); }
    const bn = ANDES.bass[(mStep / 8 | 0) % ANDES.bass.length];
    if (mStep % 4 === 0) { tone(110, 48, .18, .16, "triangle", when); noise(.06, .05, 300, when); tone(hz(bn), hz(bn), sp * 1.6, .05, "triangle", when); }
    if (mStep % 4 === 2 || mStep % 4 === 3) { CHORD[bn].forEach((iv, q) => tone(hz(bn + iv), hz(bn + iv), sp * .7, .012, "square", when + q * .012)); }
    mStep++; mNext += sp; } }
// ---------- Spiel
const SAVE = "hubert-peru"; let best = 0;
try { best = (JSON.parse(localStorage.getItem(SAVE) || "{}").best) || 0; } catch (e) { }
function saveBest() { try { localStorage.setItem(SAVE, JSON.stringify({ best })); } catch (e) { } }
let G = null, mode = "title", paused = false, fx = [], shakeT = 0, tutT = 0, overT = 0;
const meters = () => Math.floor((G.pz - PLZ) / 400);
function newGame() { newCourse(); G = { pz: PLZ, px: 0, lane: 0, y: 0, vy: 0, slide: 0, sp: 70, coins: 0, stT: 0, chase: .02, boost: 0, dead: 0, deadT: 0, how: "", fallY: 0, t: 0, nextM: 1000, score: 0 };
  camZ = 0; camX = 0; camY = 0; fx = []; tutT = 330; mode = "play"; paused = false; startMusic(); mFast = false; setTimeout(() => sayM(LINES_E.start, 3), 300); setTimeout(() => { if (G && !G.dead) sayK(); }, 2600); }
function laneHit(ob) { return Math.abs(G.px - ob.l * LANEX) < LANEX * .55; }
function crash(how) { const g = G; if (g.dead) return; if (g.boost > 0 && how !== "fall") return; g.dead = 1; g.how = how; g.deadT = 0; shakeT = 16; if (how !== "fall") { g.pz -= 320; camZ = g.pz - PLZ; g.y = 0; g.slide = 0; }
  if (how === "fall") { sayM(LINES_E.fall, 3); tone(600, 80, 1.2, .08, "triangle"); } else { sayM(LINES_E.caught, 3); sThud(); } }
function stumble() { const g = G; if (g.boost > 0) return; if (g.stT > 0) { crash("caught"); return; } g.stT = 330; shakeT = 10; sHurt(); sSqueak(); sayM(LINES_E.hurt, 2); setTimeout(() => { if (G && !G.dead && G.stT > 0 && Math.random() < .6) sayK(); }, 1200); }
function smash(ob, lx) { ob.got = 1; for (let i = 0; i < 14; i++) fx.push({ t: "chip", x: PS ? PS.x + G.px * PS.k : 400, y: 250, vx: (Math.random() - .5) * 10, vy: -4 - Math.random() * 6, life: 40, col: ob.k === "cuy" ? "#e8a050" : "#a89870" }); noise(.15, .1, 700); }
function touch(ob) { const g = G; if (ob.got || ob.done) return;
  if (ob.k === "coin") { if (laneHit(ob) && Math.abs(g.y + 140 - ob.h) < 260) { ob.got = 1; g.coins++; sCoin(); fx.push({ t: "spark", x: PS.x + g.px * PS.k, y: PS.y - 120 - g.y * PS.k, life: 22 }); if (g.coins % 25 === 0) sayM(LINES_E.coin, 1); } return; }
  if (ob.k === "kola") { if (laneHit(ob)) { ob.got = 1; g.boost = 330; mFast = true; sPower(); sayM(LINES_E.kola, 3); } return; }
  ob.done = 1;
  const hitIt = ob.k === "log" ? g.y < 150 : ob.k === "arch" ? g.slide <= 0 : ob.k === "idol" ? laneHit(ob) : ob.k === "fire" ? laneHit(ob) && g.y < 170 : ob.k === "cuy" ? laneHit(ob) && g.y < 110 : false;
  if (!hitIt) return;
  if (g.boost > 0) { smash(ob); return; }
  if (ob.k === "cuy") { ob.got = 1; fx.push({ t: "cuy", x: PS.x + ob.l * LANEX * PS.k, y: PS.y, vx: (ob.l || (Math.random() < .5 ? -1 : 1)) * 7, vy: -12, life: 60, c: ob.c }); stumble(); return; }
  crash(ob.k); }
let swipeQ = [];
function update() { frame++;
  if (mode === "title" || mode === "over") { if (mode === "title") { if (!segs.length) newCourse(); camZ += 34; camY = groundY(camZ + PLZ); bgOff += (segs[Math.floor((camZ + PLZ) / SEGL)] || { curve: 0 }).curve * .35; extendCourse(); } overT++; return; }
  if (paused) return;
  const g = G; g.t++; extendCourse(); if (tutT > 0) tutT--; if (shakeT > 0) shakeT--;
  for (const f of fx) { f.life--; if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; f.vy += .7; } } fx = fx.filter(f => f.life > 0);
  if (g.dead) { g.deadT++; if (g.how === "fall") g.fallY += 3 + g.deadT * .6; else g.chase = Math.max(-.35, g.chase - .025);
    if (g.deadT === 50 && g.how !== "fall") sayK();
    if (g.deadT > (g.how === "fall" ? 80 : 120)) { mode = "over"; overT = 0; g.score = meters() + g.coins * 5; if (g.score > best) { best = g.score; g.rec = 1; saveBest(); } mFast = false; } return; }
  while (swipeQ.length) { const d = swipeQ.shift();
    if (d === "left" && g.lane > -1) { g.lane--; tone(500, 700, .06, .03, "triangle"); }
    if (d === "right" && g.lane < 1) { g.lane++; tone(500, 700, .06, .03, "triangle"); }
    if (d === "up" && g.y <= 0) { g.vy = 38; g.slide = 0; sJump(); }
    if (d === "down") { if (g.y > 0) g.vy = Math.min(g.vy, -26); g.slide = 46; noise(.2, .05, 2500); } }
  g.px += (g.lane * LANEX - g.px) * .24;
  const seg = segs[Math.floor(g.pz / SEGL)];
  if (g.boost > 0) { g.boost--; if (g.boost === 0) mFast = false; const nx = segs[Math.floor(g.pz / SEGL) + 3]; if (nx && nx.gap && g.y <= 0) g.vy = 38; }
  g.vy -= 2.2; g.y += g.vy; if (g.y <= 0) { if (seg && seg.gap) { crash("fall"); return; } g.y = 0; g.vy = 0; }
  if (g.slide > 0) g.slide--; if (g.stT > 0) g.stT--;
  g.sp = Math.min(138, g.sp + .0065); const v = g.sp * (g.boost > 0 ? 1.55 : 1) * (g.stT > 270 ? .7 : 1);
  const z0 = g.pz; g.pz += v;
  for (let i = Math.floor(z0 / SEGL) + 1; i <= Math.floor(g.pz / SEGL); i++) for (const ob of segs[i].obs) touch(ob);
  for (const ob of segs[Math.floor(g.pz / SEGL)].obs) if (ob.k === "coin" || ob.k === "kola") touch(ob);
  const tgt = g.stT > 0 ? .08 : 1; g.chase += (tgt - g.chase) * (g.stT > 0 ? .07 : g.t < 300 ? .0025 : .006);
  camZ = g.pz - PLZ; camY += (groundY(g.pz) - camY) * .5; camX += (g.px * .72 - camX) * .2; bgOff += (seg ? seg.curve : 0) * v * .012;
  if (meters() >= g.nextM) { g.nextM += 1000; sayM(LINES_E.far, 2); [523, 659, 784].forEach((f, q) => tone(f, f, .12, .05, "square", q * .08)); }
  if (g.t % 5 === 0 && g.y <= 0 && PS) fx.push({ t: "dust", x: PS.x + g.px * PS.k + (Math.random() - .5) * 20, y: PS.y - 2, r: 4, life: 24 });
  if (g.t % 900 === 450 && Math.random() < .5) sayK(); }
// ---------- Zeichnen
const MS = 9.2;
function drawPlayer() { const g = G; if (!PS) return; const x = PS.x + g.px * PS.k, y = PS.y + g.fallY, s = PS.k * MS;
  if (g.boost > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = .35 + .15 * Math.sin(frame * .5); c.fillStyle = "#ffd23a"; ell(c, x, y - 60 * s / 2.2, 46, 66); c.fill(); c.restore(); }
  if (g.dead && g.how === "fall") { const k = Math.max(.15, 1 - g.deadT / 70); drawMario(c, x, y, s * k, { view: "back", pose: "jump", lift: 0, noShadow: 1 }); return; }
  if (g.dead) { drawMario(c, x, y, s, { view: "front", pose: "stand", scared: 1 }); return; }
  if (g.slide > 0 && g.y <= 0) { drawMario(c, x, y, s, { pose: "slide" }); return; }
  if (g.y > 0) { // Schatten bleibt am Boden
    ell(c, x, y, 13 * s, 3.6 * s); c.fillStyle = "rgba(0,0,0,.25)"; c.fill(); drawMario(c, x, y, s, { view: "back", pose: "jump", lift: g.y * PS.k / s, noShadow: 1 }); return; }
  drawMario(c, x, y, s, { view: "back", t: g.pz * .0125 + (g.stT > 0 ? Math.sin(frame * .6) * .3 : 0) }); }
function drawChasers() { const g = G; if (!PS) return; const mx = PS.x + g.px * PS.k, ch = g.chase; if (ch > .95) return;
  const by = 392 + Math.max(0, ch) * 160, t = frame * .32, conv = g.dead && g.how !== "fall" ? Math.min(1, g.deadT / 40) : 0;
  const pos = [[-150, 0, 1, 3.4], [150, 6, 2, 3.6], [-60, 26, 3, 3.9], [70, 30, 0, 4]];
  for (const [dx, dy, cc, sc] of pos) { const x = mx + dx * (1 - conv * .7), y = by + dy - conv * 70; drawCuy(c, x, y, sc, { view: "back", t: t + dx, c: cc, look: dx < 0 ? 1 : -1 }); }
  const kx = mx - 250 * (1 - conv * .6), ky = by + 40 - conv * 60; drawCuy(c, kx, ky, 5.6, { view: "back", t: t * .8, c: 0, king: 1, look: 1 }); }
function drawFx() { for (const f of fx) {
  if (f.t === "dust") { c.fillStyle = "rgba(230,210,170," + (f.life / 24 * .5) + ")"; ell(c, f.x, f.y - (24 - f.life) * .6, f.r + (24 - f.life) * .5, (f.r + (24 - f.life) * .5) * .6); c.fill(); }
  else if (f.t === "spark") { const k = 1 - f.life / 22; c.fillStyle = "rgba(255,230,90," + (1 - k) + ")"; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; star5(c, f.x + Math.cos(a) * k * 30, f.y + Math.sin(a) * k * 30, 5, 2, a); c.fill(); } }
  else if (f.t === "chip") { c.fillStyle = f.col; c.fillRect(f.x - 4, f.y - 4, 8, 8); }
  else if (f.t === "cuy") { c.save(); c.translate(f.x, f.y); c.rotate(f.life * .3); drawCuy(c, 0, 10, 3.6, { view: "front", c: f.c, noShadow: 1 }); c.restore(); } } }
function txt(s, x, y, size, col = "#fff", al = "center", ol = OL) { c.font = "900 " + size + "px system-ui, Roboto, Arial, sans-serif"; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (ol) { c.lineWidth = size / 4; c.strokeStyle = ol; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function pill(x, y, w, h, r, fill, ol = OL, lw = 2.5) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (ol) { c.strokeStyle = ol; c.lineWidth = lw; c.stroke(); } }
function drawBubble() { if (!bubble) return; bubble.t--; if (bubble.t <= 0) { bubble = null; return; }
  const who = bubble.king ? "Rey Cuy: " : "Mario: ", t2 = who + bubble.txt; c.font = "900 17px system-ui, Arial"; const w = c.measureText(t2).width + 30;
  pill(400 - w / 2, 58, w, 36, 16, "#fff"); txt(t2, 400, 77, 17, bubble.king ? "#c8780a" : "#1a4ea8", "center", null); }
function drawHUD() { const g = G;
  pill(10, 8, 168, 42, 14, "rgba(255,255,255,.9)"); txt(meters() + " m", 64, 30, 22, OL, "center", null);
  ell(c, 128, 29, 11, 11); c.fillStyle = lgr(c, 0, 18, 0, 40, ["#fff6b0", "#ffc82a", "#c88a10"]); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke(); txt("" + g.coins, 155, 30, 18, OL, "center", null);
  pill(W - 56, 8, 44, 44, 12, "rgba(255,255,255,.9)"); txt("II", W - 34, 31, 16, OL, "center", null);
  if (g.boost > 0) { pill(186, 14, 120, 30, 12, "#ffe45a"); txt("INKA KOLA", 246, 30, 14, "#1a4ea8", "center", null); rr(c, 192, 38, 108 * g.boost / 330, 4, 2); c.fillStyle = "#e0202e"; c.fill(); }
  if (g.stT > 0 && !g.dead) { c.fillStyle = "rgba(224,32,46," + (.18 + .1 * Math.sin(frame * .3)) * Math.min(1, g.stT / 60) + ")"; c.fillRect(0, 0, W, 10); c.fillRect(0, H - 10, W, 10); c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H); }
  if (tutT > 0) { c.globalAlpha = Math.min(1, tutT / 40); pill(150, 312, 500, 44, 18, "rgba(20,12,20,.7)", null); txt("Przesuń palcem:  ⬆ skok   ⬇ ślizg   ⬅ ➡ zmiana toru", 400, 334, 16, "#fff", "center", null); c.globalAlpha = 1; }
  drawBubble();
  if (paused) { c.fillStyle = "rgba(20,12,20,.72)"; c.fillRect(0, 0, W, H); txt("Pauza", 400, 80, 46); ["▶ Dalej", "↺ Od nowa", "⬅ Menu gry"].forEach((l, i) => { pill(290, 120 + i * 58, 220, 46, 23, "#fff"); txt(l, 400, 144 + i * 58, 20, OL, "center", null); }); } }
function drawLogo(y) { c.save(); c.translate(400, y); c.rotate(-.03); txt("¡CORRE,", -70, -26, 44, "#fff", "center", "#c81e2c"); txt("MARIO!", 70, 22, 58, "#ffe45a", "center", "#c81e2c"); c.restore(); txt("Ucieczka przed świnkami morskimi", 400, y + 62, 16, "#fff"); }
function drawTitle() { c.fillStyle = "rgba(20,12,20,.35)"; c.fillRect(0, 0, W, H);
  drawLogo(92);
  drawMario(c, 150, 330, 3.3, { view: "front", pose: frame % 120 < 60 ? "stand" : "jump", lift: frame % 120 < 60 ? 0 : Math.sin((frame % 60) / 60 * PI) * 10 });
  drawCuy(c, 620, 336, 6.2, { view: "front", c: 0, king: 1, angry: 1, t: frame * .1 }); drawCuy(c, 720, 340, 3.6, { view: "front", c: 2, angry: 1, t: frame * .2 + 1 }); drawCuy(c, 535, 344, 3.3, { view: "front", c: 1, angry: 1, t: frame * .2 + 2 });
  pill(310, 222, 180, 54, 27, lgr(c, 0, 222, 0, 276, ["#7ad04a", "#3a9a2a"])); txt("▶ ¡A correr!", 400, 249, 22, "#fff");
  txt("Rekord: " + best, 400, 300, 17, "#ffe45a"); pill(12, 8, 110, 40, 20, "#fff"); txt("⬅ Menu", 67, 29, 17, OL, "center", null);
  pill(W - 56, 8, 44, 44, 12, "#fff"); txt(musicOn ? "♫" : "✕", W - 34, 31, 18, OL, "center", null); }
function drawOver() { const g = G; c.fillStyle = "rgba(20,12,20,.6)"; c.fillRect(0, 0, W, H);
  // Haufen Meerschweinchen auf Mario
  const bx = 220, by = 330; if (g.how === "fall") { drawMario(c, bx, by - 40 + Math.sin(overT * .08) * 6, 2.6, { view: "front", pose: "jump", scared: 1, lift: 0, noShadow: 1 }); for (let i = 0; i < 3; i++) { ell(c, bx - 80 + i * 70, by - 160 - ((overT * 2 + i * 40) % 120), 2, 2); } }
  else { drawMario(c, bx, by, 2.8, { view: "front", pose: "stand", scared: 1 });
    const pile = [[-70, 0, 1], [70, 2, 2], [-40, -60, 3], [44, -64, 0], [-10, -112, 1], [0, -10, 2]];
    pile.forEach(([dx, dy, cc], i) => drawCuy(c, bx + dx, by + dy - Math.abs(Math.sin(overT * .15 + i)) * 8, 3.4, { view: "front", c: cc, angry: 1, t: overT * .2 + i }));
    drawCuy(c, bx, by - 150 - Math.abs(Math.sin(overT * .1)) * 10, 4.6, { view: "front", c: 0, king: 1, angry: 1 }); }
  pill(430, 60, 330, 200, 22, "rgba(255,255,255,.95)"); txt(g.how === "fall" ? "¡AL ABISMO!" : "¡TE ATRAPARON!", 595, 92, 28, "#c81e2c", "center", null);
  txt(meters() + " m   •   " + g.coins + " złota", 595, 132, 20, OL, "center", null); txt("Punkty: " + g.score, 595, 170, 26, "#1a4ea8", "center", null);
  txt(g.rec ? "★ NOWY REKORD! ★" : "Rekord: " + best, 595, 210, 18, g.rec ? "#e0a010" : OL, "center", null);
  if (overT > 40) { pill(450, 280, 150, 50, 25, lgr(c, 0, 280, 0, 330, ["#7ad04a", "#3a9a2a"])); txt("↺ Jeszcze raz", 525, 305, 17, "#fff"); pill(612, 280, 130, 50, 25, "#fff"); txt("⬅ Menu", 677, 305, 17, OL, "center", null); } }
function render() { c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingEnabled = true;
  c.save(); if (shakeT > 0) c.translate((Math.random() - .5) * shakeT, (Math.random() - .5) * shakeT);
  drawWorld(c, mode === "play" ? drawPlayer : mode === "over" ? () => { } : null);
  if (G && mode === "play") { drawChasers(); drawFx(); if (G.boost > 0) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = hash(i, frame >> 1) * TAU, r0 = 120 + hash(i + 9, frame >> 1) * 80; c.beginPath(); c.moveTo(400 + Math.cos(a) * r0, 170 + Math.sin(a) * r0 * .6); c.lineTo(400 + Math.cos(a) * (r0 + 120), 170 + Math.sin(a) * (r0 + 120) * .6); c.stroke(); } } }
  c.restore();
  if (mode === "title") drawTitle(); else if (mode === "play") drawHUD(); else if (mode === "over") drawOver(); }
// ---------- Eingabe
const ptr = new Map();
function stageXY(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { ac(); unlockSpeech(); const [x, y] = stageXY(e); if (mode !== "play" || paused) { tap(x, y); return; } if (x > W - 64 && y < 60) { paused = true; return; } ptr.set(e.pointerId, { x, y, done: false }); });
cv.addEventListener("pointermove", e => { const p = ptr.get(e.pointerId); if (!p || p.done) return; const [x, y] = stageXY(e), dx = x - p.x, dy = y - p.y; if (Math.hypot(dx, dy) > 26) { swipeQ.push(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down")); p.done = true; } });
const upP = e => ptr.delete(e.pointerId); cv.addEventListener("pointerup", upP); cv.addEventListener("pointercancel", upP);
addEventListener("keydown", e => { ac(); if (e.repeat) return; const k = e.key; if (mode === "play" && !paused) { if (k === "ArrowLeft" || k === "a") swipeQ.push("left"); if (k === "ArrowRight" || k === "d") swipeQ.push("right"); if (k === "ArrowUp" || k === "w" || k === " ") swipeQ.push("up"); if (k === "ArrowDown" || k === "s") swipeQ.push("down"); }
  else if (k === "Enter" || k === " ") tap(400, 249); if (k === "Escape") window.pjBack(); });
function tap(x, y) {
  if (mode === "title") { if (x < 130 && y < 56) { location.href = "index.html"; return; } if (x > W - 64 && y < 60) { musicOn = !musicOn; return; } if (y > 200 && y < 290 && x > 280 && x < 520) newGame(); return; }
  if (mode === "over") { if (overT < 40) return; if (y > 270 && y < 340) { if (x > 440 && x < 605) newGame(); else if (x > 605 && x < 750) { mode = "title"; mOn = true; } } return; }
  if (paused) { const i = Math.floor((y - 120) / 58); if (x > 290 && x < 510 && i >= 0 && i < 3) { if (i === 0) paused = false; else if (i === 1) newGame(); else { paused = false; mode = "title"; } } } }
window.pjBack = () => { if (mode === "play" && !paused) { paused = true; return true; } if (mode === "play" && paused) { paused = false; mode = "title"; return true; } if (mode === "over") { mode = "title"; return true; } location.href = "index.html"; return true; };
// ---------- Schleife
let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } musicPE(); render(); requestAnimationFrame(loop); }
newCourse(); startMusic(); requestAnimationFrame(loop);
// Test-Haken
window.__pe = { get G() { return G; }, get mode() { return mode; }, newGame, swipe: d => swipeQ.push(d), step(n) { for (let i = 0; i < n; i++) update(); render(); }, render, set auto(v) { autoP = v; } };
let autoP = false;
const _upd = update; update = function () { if (autoP && mode === "play" && G && !G.dead) autoPilot(); _upd(); };
function autoPilot() { const g = G, i0 = Math.floor(g.pz / SEGL); for (let i = i0 + 1; i < i0 + 9; i++) { const sg = segs[i]; if (!sg) continue;
  if (sg.gap && g.y <= 0 && i - i0 <= 3) { swipeQ.push("up"); return; }
  for (const ob of sg.obs) { if (ob.done || ob.got) continue; const near = i - i0;
    if (ob.k === "log" && near <= 3 && g.y <= 0) { swipeQ.push("up"); return; }
    if (ob.k === "arch" && near <= 3 && g.slide <= 0) { swipeQ.push("down"); return; }
    if ((ob.k === "idol" || ob.k === "fire" || ob.k === "cuy") && ob.l === g.lane && near <= 6) { const blocked = l => sg.obs.some(o => o.l === l && (o.k === "idol" || o.k === "fire" || o.k === "cuy")); const to = [g.lane - 1, g.lane + 1].filter(l => l >= -1 && l <= 1 && !blocked(l)); if (to.length) { swipeQ.push(to[0] < g.lane ? "left" : "right"); return; } } } } }
