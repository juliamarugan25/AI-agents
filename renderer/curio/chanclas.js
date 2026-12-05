/* Scene pack «¿Se puede conducir en chanclas?» (curio-chanclas). Uses window.CU (curio.html) and
   the car/clouds from the flecha pack (spec.uses: ["flecha"]). Same coral car, same palette.
   Layout: captions live at y 380–680, so the action sits between y 740 and 1500. */
{
const { W, H, clamp, lerp, E, seg, rnd, keys, shade, rr, lg, rg, cam, P, planeXY, planeXZ, planeYZ, poly, box, softShadow, label, stamp, ring, sky, vignette } = window.CU;
const { car3, cloud, CORAL, INK, MINT, YEL, CREAM, RED } = window.FLECHA;
const SKIN = '#EDB894', SOLE = '#2BB3C0', STRAP = '#FFD233', BLUEPRINT = '#13294B';

/* ---------- props (screen space) ---------- */
// flip-flop seen from above, toe pointing up (−y). bend 0..1 folds the front half under.
function flipflop(c, x, y, s, rot = 0, o = {}) {
  const bend = o.bend || 0, col = o.col || SOLE;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (o.strapsOnly) { c.lineCap = 'round'; c.strokeStyle = shade(STRAP, -0.25); c.lineWidth = 20; const ty = -78 * (1 - 0.42 * bend) + 30 * bend;
    c.beginPath(); c.moveTo(0, ty); c.quadraticCurveTo(-36, -20, -50, 22); c.moveTo(0, ty); c.quadraticCurveTo(36, -20, 50, 22); c.stroke(); c.strokeStyle = STRAP; c.lineWidth = 13; c.stroke();
    c.fillStyle = shade(STRAP, -0.3); c.beginPath(); c.arc(0, ty, 10, 0, Math.PI * 2); c.fill(); c.restore(); return; }
  const sole = () => { c.beginPath(); c.moveTo(0, -130); c.bezierCurveTo(62, -130, 70, -40, 52, 20); c.bezierCurveTo(40, 70, 52, 120, 0, 128); c.bezierCurveTo(-50, 120, -42, 70, -48, 20); c.bezierCurveTo(-66, -40, -60, -130, 0, -130); c.closePath(); };
  c.shadowColor = 'rgba(15,20,40,.35)'; c.shadowBlur = 22; c.shadowOffsetY = 10;
  c.save(); c.translate(0, 12); c.scale(1, 1); sole(); c.fillStyle = shade(col, -0.35); c.fill(); c.restore();
  c.shadowColor = 'transparent';
  // fold: the toe part is squashed towards the heel and darkened
  c.save(); if (bend) { c.translate(0, 0); c.scale(1, 1 - 0.42 * bend); c.translate(0, 30 * bend); }
  sole(); c.fillStyle = lg(c, -60, -130, 60, 130, [shade(col, 0.25), col, shade(col, -0.08)]); c.fill();
  if (bend) { c.fillStyle = `rgba(10,20,40,${0.35 * bend})`; c.fillRect(-70, -140, 140, 110); }
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -100); c.quadraticCurveTo(-44, 0, -28, 100); c.stroke();
  c.restore();
  if (!o.noStraps) {
    c.lineCap = 'round'; c.strokeStyle = shade(STRAP, -0.25); c.lineWidth = 20;
    const ty = -78 * (1 - 0.42 * bend) + 30 * bend;
    c.beginPath(); c.moveTo(0, ty); c.quadraticCurveTo(-36, -20, -50, 22); c.moveTo(0, ty); c.quadraticCurveTo(36, -20, 50, 22); c.stroke();
    c.strokeStyle = STRAP; c.lineWidth = 13; c.stroke();
    c.fillStyle = shade(STRAP, -0.3); c.beginPath(); c.arc(0, ty, 10, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
// bare foot seen from above (toes up), drawn on top of a flip-flop
function foot(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.shadowColor = 'rgba(40,20,10,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  c.beginPath(); c.moveTo(-4, -92); c.bezierCurveTo(52, -92, 56, -20, 44, 30); c.bezierCurveTo(36, 70, 44, 112, 0, 116); c.bezierCurveTo(-40, 112, -36, 70, -40, 30); c.bezierCurveTo(-56, -30, -50, -92, -4, -92); c.closePath();
  c.fillStyle = lg(c, -50, -90, 50, 110, [shade(SKIN, 0.12), SKIN, shade(SKIN, -0.1)]); c.fill(); c.shadowColor = 'transparent';
  const toes = [[-30, -104, 17], [-6, -116, 14], [14, -112, 12], [30, -104, 11], [42, -92, 10]];
  for (const [tx, ty, r] of toes) { c.beginPath(); c.arc(tx, ty, r, 0, Math.PI * 2); c.fillStyle = shade(SKIN, 0.05); c.fill(); c.fillStyle = 'rgba(255,240,235,.7)'; c.beginPath(); c.arc(tx, ty - r * 0.35, r * 0.45, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
// closed trainer seen from the side, toe to the right
function shoe(c, x, y, s, o = {}) {
  const col = o.col || INK;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.shadowColor = 'rgba(15,20,40,.3)'; c.shadowBlur = 20; c.shadowOffsetY = 10;
  c.beginPath(); c.moveTo(-120, 30); c.lineTo(-118, -40); c.bezierCurveTo(-116, -70, -80, -80, -60, -70); c.lineTo(-20, -60); c.bezierCurveTo(10, -40, 60, -30, 100, -10); c.bezierCurveTo(130, 2, 132, 30, 118, 34); c.closePath();
  c.fillStyle = lg(c, 0, -80, 0, 30, [shade(col, 0.25), col]); c.fill(); c.shadowColor = 'transparent';
  rr(c, -126, 22, 256, 26, 13); c.fillStyle = '#F4F1EA'; c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(-120, 38, 244, 6);
  c.strokeStyle = MINT; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-70, 4); c.quadraticCurveTo(-10, -26, 50, -2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-34 + k * 20, -54 + k * 6); c.lineTo(-14 + k * 20, -46 + k * 6); c.stroke(); }
  c.restore();
}
function check(c, x, y, r, ok, t, t0) {
  if (t < t0) return; const u = E.back(seg(t, t0, t0 + 0.3));
  c.save(); c.translate(x, y); c.scale(u, u);
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = ok ? MINT : RED; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.22; c.lineCap = 'round'; c.beginPath();
  if (ok) { c.moveTo(-r * 0.42, 0); c.lineTo(-r * 0.1, r * 0.32); c.lineTo(r * 0.45, -r * 0.3); } else { c.moveTo(-r * 0.36, -r * 0.36); c.lineTo(r * 0.36, r * 0.36); c.moveTo(r * 0.36, -r * 0.36); c.lineTo(-r * 0.36, r * 0.36); }
  c.stroke(); c.restore();
}
function card(c, x, y, w, h, o = {}) {
  c.save(); c.shadowColor = 'rgba(10,15,35,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18;
  rr(c, x - w / 2, y - h / 2, w, h, o.r ?? 26); c.fillStyle = o.bg || '#FFFFFF'; c.fill(); c.restore();
}
function road(c, m, T, speed) {
  sky(c, '#AFDDF0', '#EFE7DC');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 4; i++) cloud(c, ((rnd(i) * 1400 + T * (14 + i * 5)) % 1500) - 200, 140 + i * 70, 0.7 + rnd(i + 3) * 0.5); c.restore();
  // far hills, verge, asphalt with moving dashes
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const hy = P(m, 0, -600, 0)[1];
  c.fillStyle = lg(c, 0, hy - 160, 0, hy, ['#9ED3B6', '#7FBF9E']); c.beginPath(); c.moveTo(0, hy);
  for (let x = 0; x <= W; x += 60) c.lineTo(x, hy - 90 - 60 * Math.sin(x / 210 + 1) - 30 * Math.sin(x / 90)); c.lineTo(W, hy); c.closePath(); c.fill(); c.restore();
  c.save(); planeXY(c, m, 0);
  const X0 = m.cx - 4000, base = Math.floor(m.cx / 300) * 300, off = (T * speed) % 300;
  c.fillStyle = lg(c, 0, -900, 0, 900, ['#A7D7B5', '#8CC9A0']); c.fillRect(X0, -900, 8000, 2600);
  c.fillStyle = lg(c, 0, -260, 0, 320, ['#5B6274', '#474D5D']); c.fillRect(X0, -260, 8000, 580);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(X0, -250, 8000, 8); c.fillRect(X0, 306, 8000, 8);
  for (let k = -16; k < 16; k++) c.fillRect(base + k * 300 - off, 26, 170, 10);
  c.restore();
}

/* ---------- the motorbike + rider (side view, heading right) ---------- */
function moto(c, x, y, s, T, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(20,25,45,.35)'; c.beginPath(); c.ellipse(0, 118, 250, 26, 0, 0, Math.PI * 2); c.fill(); c.restore();
  const wheel = wx => {
    c.fillStyle = '#151821'; c.beginPath(); c.arc(wx, 60, 62, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3A4050'; c.beginPath(); c.arc(wx, 60, 40, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#B9C1CF'; c.lineWidth = 5; const a0 = T * 9;
    for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; c.beginPath(); c.moveTo(wx, 60); c.lineTo(wx + Math.cos(a) * 38, 60 + Math.sin(a) * 38); c.stroke(); }
    c.fillStyle = '#D9DEE7'; c.beginPath(); c.arc(wx, 60, 10, 0, Math.PI * 2); c.fill();
  };
  wheel(-165); wheel(170);
  // frame, exhaust, fork
  c.strokeStyle = '#2C3140'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-165, 60); c.lineTo(-40, -10); c.lineTo(80, -20); c.moveTo(170, 60); c.lineTo(120, -80); c.stroke();
  c.fillStyle = lg(c, -150, 20, 30, 50, ['#C9CED8', '#7C8597']); rr(c, -170, 18, 170, 26, 13); c.fill();
  // engine block
  rr(c, -50, -30, 110, 80, 18); c.fillStyle = lg(c, 0, -30, 0, 50, ['#4B5263', '#22262F']); c.fill();
  // tank + seat + tail
  c.beginPath(); c.moveTo(-10, -40); c.bezierCurveTo(10, -100, 110, -110, 130, -60); c.lineTo(100, -30); c.closePath();
  c.fillStyle = lg(c, 0, -110, 0, -30, [shade(CORAL, 0.25), CORAL, shade(CORAL, -0.2)]); c.fill();
  c.beginPath(); c.moveTo(-170, -40); c.lineTo(-10, -48); c.lineTo(-6, -30); c.lineTo(-150, -22); c.closePath(); c.fillStyle = '#1E2230'; c.fill();
  c.beginPath(); c.moveTo(-220, -52); c.lineTo(-150, -44); c.lineTo(-140, -22); c.lineTo(-200, -26); c.closePath(); c.fillStyle = shade(CORAL, -0.1); c.fill();
  c.fillStyle = '#FFF6D8'; c.beginPath(); c.ellipse(150, -84, 16, 20, 0, 0, Math.PI * 2); c.fill();
  // rider (no face: full helmet with a dark visor)
  const lean = Math.sin(T * 2) * 1.5;
  c.save(); c.translate(0, lean);
  c.strokeStyle = '#2B3D66'; c.lineWidth = 46; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-70, -60); c.lineTo(10, -40); c.lineTo(-6, 34); c.stroke();          // leg: hip → knee → shin
  c.beginPath(); c.moveTo(-80, -70); c.lineTo(-30, -200); c.stroke();                        // torso
  c.strokeStyle = '#33497A'; c.lineWidth = 30; c.beginPath(); c.moveTo(-30, -180); c.lineTo(50, -130); c.lineTo(110, -110); c.stroke();   // arm
  c.fillStyle = '#151821'; c.beginPath(); c.arc(114, -108, 16, 0, Math.PI * 2); c.fill();  // glove
  // helmet
  c.fillStyle = lg(c, -60, -300, 20, -200, ['#F4F6FA', '#BCC4D2']); c.beginPath(); c.arc(-14, -248, 50, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1B2232'; c.beginPath(); c.moveTo(8, -270); c.quadraticCurveTo(40, -258, 34, -228); c.lineTo(0, -232); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-30, -272, 18, 8, -0.5, 0, Math.PI * 2); c.fill();
  // boot (closed footwear) on the footpeg
  if (!o.bare) { c.save(); c.translate(6, 40); c.rotate(-0.05); shoe(c, 0, 0, 0.42, { col: '#1E2230' }); c.restore(); }
  else { c.save(); c.translate(12, 40); c.rotate(Math.PI / 2 + 0.2); flipflop(c, 0, 0, 0.36, 0); c.restore(); }
  c.restore();
  c.restore();
  return { boot: [x + 6 * s, y + 40 * s] };
}

/* ================= scenes ================= */
const SC = window.SCENES;

// 1 (+9 loop): the coral car on the road; hook badges
SC.street = (c, p) => {
  const { t, d, T, mode } = p, loop = mode === 'loop';
  const [s, cx] = loop ? keys(t, [[0, 1.05, 60], [d, 1.3, 0]], E.sine) : keys(t, [[0, 1.3, 0], [0.8, 1.12, 20], [d, 1.05, 60]], E.out);
  const carX = T * 900;   // the car really drives (wheels spin); the camera follows it
  const m = cam(carX + cx + Math.sin(T * 1.3) * 10, 0, s, { oy: 1200 });
  road(c, m, T, 0);
  car3(c, m, { x: carX, y: 40, color: CORAL });
  if (!loop) {
    label(c, '¡OYE, OYE, OYE!', 540, 790, t, -1, p.w('sabias') - 0.1, { bg: RED, size: 76, rot: -0.04 + 0.03 * Math.sin(t * 30) * Math.exp(-t * 3) });
    label(c, '¿SABÍAS QUE…?', 540, 790, t, p.w('sabias') - 0.05, p.w('chanclas') - 0.1, { bg: YEL, fg: INK, size: 78, rot: -0.04 });
    const tc = p.w('chanclas');
    if (t > tc - 0.05) { const u = E.back(seg(t, tc - 0.05, tc + 0.35)), bob = Math.sin((t - tc) * 3) * 8; flipflop(c, 540, 880 + bob - 60 * (1 - u), 1.35 * u, -0.5 + 0.06 * Math.sin(t * 2)); }
    stamp(c, '¿PROHIBIDO? NO', 540, 1440, t, p.w('prohibido') + 0.1, MINT, 84, -0.08);
  } else {
    label(c, 'ENSÉÑALE ESTO 👉', 540, 800, t, p.w('ensenale') - 0.05, d, { bg: YEL, fg: INK, size: 64, rot: -0.04 });
  }
  vignette(c, 0.18);
};

// 2–3: searching the Reglamento; then article 18.1 under the highlighter
SC.search = (c, p) => {
  const { t, d, T, mode } = p;
  sky(c, '#1B2B52', '#0F1A33');
  c.save(); c.globalAlpha = 0.18; c.strokeStyle = '#6E8CC8'; c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  const [sc, dy] = keys(t, [[0, 0.96, 20], [d, 1.03, -10]], E.sine);
  c.save(); c.translate(540, 1110 + dy); c.scale(sc, sc); c.translate(-540, -1110);
  // the document
  card(c, 540, 1190, 820, 760, { bg: '#FBFAF6' });
  c.fillStyle = INK; c.font = '800 34px Inter'; c.textAlign = 'left'; c.fillText('REGLAMENTO GENERAL', 175, 885); c.fillText('DE CIRCULACIÓN', 175, 926);
  c.fillStyle = '#8A93A6'; c.font = '600 24px Inter'; c.fillText('Real Decreto 1428/2003 · texto consolidado', 175, 962);
  if (mode !== 'law') {
    for (let k = 0; k < 11; k++) { c.fillStyle = k % 4 === 0 ? '#CBD2DE' : '#E3E7EE'; rr(c, 175, 1010 + k * 42, k % 4 === 0 ? 300 : 730 - (k * 53) % 180, 16, 8); c.fill(); }
    // search bar types the word
    const q1 = 'chanclas', q2 = 'descalzo', t2 = p.w('descalzo') - 0.2, tn = p.w('ninguna');
    const q = t < t2 ? q1.slice(0, Math.floor(clamp(t / 0.6) * q1.length)) : q2.slice(0, Math.floor(clamp((t - t2) / 0.5) * q2.length));
    card(c, 540, 750, 700, 110, { r: 55 });
    c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(250, 742, 22, 0, Math.PI * 2); c.moveTo(266, 758); c.lineTo(286, 778); c.stroke();
    c.fillStyle = INK; c.font = '800 54px Inter'; c.textAlign = 'left'; c.fillText(q + (Math.floor(T * 3) % 2 ? '|' : ''), 315, 770);
    // results
    const res = (txt, y, t0) => { if (t < t0) return; const u = E.back(seg(t, t0, t0 + 0.3)); c.save(); c.translate(540, y); c.scale(u, u); card(c, 0, 0, 640, 104, { bg: INK, r: 24 }); c.fillStyle = '#fff'; c.font = '800 42px Inter'; c.textAlign = 'left'; c.fillText(txt, -280, 15); c.fillStyle = RED; c.font = '800 46px Inter'; c.textAlign = 'right'; c.fillText('0', 280, 16); c.restore(); };
    res('«chanclas»', 1230, Math.min(0.75, t2 - 0.2)); res('«descalzo»', 1360, t2 + 0.6);
    stamp(c, '0 RESULTADOS', 540, 1500, t, tn, RED, 74, -0.07);
  } else {
    // article 18.1 (verbatim from the consolidated BOE text)
    const tl = p.w('libertad'), ta = p.w('articulo');
    c.fillStyle = INK; c.font = '800 38px Inter'; c.textAlign = 'left'; c.fillText('Artículo 18. Otras obligaciones', 175, 1045); c.fillText('del conductor.', 175, 1090);
    const lines = ['1. El conductor de un vehículo está', 'obligado a mantener su propia', '§libertad de movimientos§, el campo', 'necesario de visión y la atención', 'permanente a la conducción…'];
    c.font = '600 38px Inter';
    lines.forEach((ln, i) => {
      const y = 1170 + i * 58;
      if (ln.includes('§')) {
        const [a, b, rest] = ln.split('§'); const wa = c.measureText(a).width, wb = c.measureText(b).width, u = E.io(seg(t, tl - 0.1, tl + 0.6));
        c.fillStyle = 'rgba(255,210,51,.85)'; rr(c, 172 + wa, y - 38, (wb + 8) * u, 52, 8); c.fill();
        c.fillStyle = '#1F2638'; c.fillText(a + b + rest, 175, y);
      } else { c.fillStyle = '#3A4256'; c.fillText(ln, 175, y); }
    });
    label(c, 'ART. 18.1 RGC', 540, 1500, t, ta - 0.05, d, { bg: YEL, fg: INK, size: 56, rot: -0.03 });
  }
  c.restore();
  vignette(c, 0.25);
};

// 4: the footwell from above — the flip-flop folds, slips off and jams under the brake
SC.pedals = (c, p) => {
  const { t, d, T } = p, tb = p.w('dobla'), ts = p.w('sale'), te = p.w('engancha');
  sky(c, '#262B3A', '#10131C');
  const [z, oy] = keys(t, [[0, 1.22, -40], [te, 1.25, -40], [te + 0.5, 1.45, -90], [d, 1.5, -95]]);
  c.save(); c.translate(540, 1150); c.scale(z, z); c.translate(-540, -1150 + oy);
  // floor mat + footwell
  c.fillStyle = lg(c, 0, 760, 0, 1620, ['#1A1E2A', '#2D3344']); rr(c, 110, 760, 860, 860, 50); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 3; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(150, 1260 + k * 24); c.lineTo(930, 1260 + k * 24); c.stroke(); }
  const pedal = (x, y, w, h, lab, hot) => {
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 16;
    rr(c, x - w / 2, y - h / 2, w, h, 18); c.fillStyle = lg(c, 0, y - h / 2, 0, y + h / 2, ['#5C6378', '#3A4052']); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x - w / 2 + 16, y - h / 2 + k * h / 5); c.lineTo(x + w / 2 - 16, y - h / 2 + k * h / 5); c.stroke(); }
    c.fillStyle = hot ? YEL : 'rgba(255,255,255,.55)'; c.font = '800 26px Inter'; c.textAlign = 'center'; c.fillText(lab, x, y + h / 2 + 44);
  };
  const BR = [520, 1010], AC = [780, 1000];
  pedal(270, 1010, 160, 120, 'EMBRAGUE');
  // the flip-flop slides under the brake pedal (drawn before the pedal so it sits underneath)
  const slip = E.io(seg(t, ts, ts + 0.6)), jam = E.io(seg(t, te - 0.1, te + 0.5));
  const ffX = lerp(lerp(AC[0], 700, slip), BR[0] + 10, jam), ffY = lerp(lerp(1160, 1330, slip), BR[1] + 60, jam), ffR = lerp(lerp(-0.05, 0.5, slip), 1.25, jam);
  const bend = Math.max(E.out(seg(t, tb - 0.1, tb + 0.35)) * (1 - slip), 0);
  if (jam > 0.5) flipflop(c, ffX, ffY, 0.95, ffR, { bend: 0.15 });
  pedal(BR[0], BR[1], 190, 130, 'FRENO', jam > 0.5);
  const attached = t < ts;
  c.save(); rr(c, AC[0] - 60, 860, 120, 270, 20); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 16; c.fillStyle = lg(c, 0, 860, 0, 1130, ['#5C6378', '#3A4052']); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '800 26px Inter'; c.textAlign = 'center'; c.fillText('ACELERADOR', AC[0], 1172);
  // the foot: on the accelerator, then heads for the brake (it leaves the flip-flop behind)
  if (jam <= 0.5) flipflop(c, ffX, ffY, 0.95, ffR, { bend, noStraps: attached });
  const go = E.io(seg(t, ts, ts + 0.7)), fx = lerp(AC[0], BR[0] + 20, go), fy = lerp(1150, 1110, go) - 30 * Math.sin(go * Math.PI);
  foot(c, fx, fy + 30 * bend, 0.92, lerp(-0.05, 0.05, go));
  if (attached) flipflop(c, ffX, ffY, 0.95, ffR, { bend, strapsOnly: true });
  c.restore();
  label(c, 'SE DOBLA', 300, 1500, t, tb, ts - 0.05, { bg: INK, size: 46, rot: -0.04 });
  label(c, 'SE SALE', 780, 1500, t, ts + 0.1, te - 0.05, { bg: INK, size: 46, rot: 0.03 });
  if (t > te + 0.3) ring(c, 520, 1030, 230, t, te + 0.3, d, RED);
  label(c, '¡FRENO BLOQUEADO!', 540, 1530, t, te + 0.45, d, { bg: RED, size: 54, rot: -0.04 });
  vignette(c, 0.3);
};

// 5: the agent can fine you — for how you drive, not for the flip-flop
SC.ticket = (c, p) => {
  const { t, d, T } = p, tm = p.w('multar'), tc = p.w('chancla'), tcd = p.w('conduces');
  sky(c, '#E9EEF5', '#D5DDE8');
  const [r, y0] = keys(t, [[0, 0.12, 1700], [0.5, -0.04, 1100], [d, -0.02, 1080]], E.out);
  c.save(); c.translate(540, y0); c.rotate(r);
  card(c, 0, 0, 760, 640, { bg: '#FFFDF7' });
  c.fillStyle = '#1D4ED8'; rr(c, -380, -320, 760, 110, 26); c.fill(); c.fillRect(-380, -250, 760, 40);
  c.fillStyle = '#fff'; c.font = '800 48px Inter'; c.textAlign = 'center'; c.fillText('DENUNCIA', 0, -248);
  c.textAlign = 'left'; c.fillStyle = '#7A8399'; c.font = '700 26px Inter';
  c.fillText('HECHO', -320, -150); c.fillText('NORMA', -320, 30);
  c.fillStyle = INK; c.font = '700 36px Inter';
  c.fillText('No mantener la libertad', -320, -100); c.fillText('de movimientos al conducir', -320, -54);
  c.fillText('Art. 18.1 RGC', -320, 80);
  c.strokeStyle = '#CBD2DE'; c.lineWidth = 3; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(-320, 180); c.lineTo(320, 180); c.stroke(); c.setLineDash([]);
  c.restore();
  stamp(c, 'MULTA', 640, 1300, t, tm, RED, 96, -0.16);
  // "no por la chancla…"
  if (t > tc - 0.1) {
    const u = E.back(seg(t, tc - 0.1, tc + 0.25)), f = 1 - E.io(seg(t, tcd - 0.2, tcd + 0.2));
    c.save(); c.globalAlpha = f; flipflop(c, 290, 780, 0.6 * u, -0.4); check(c, 380, 700, 44, false, t, tc + 0.1); c.restore();
  }
  label(c, 'CÓMO CONDUCES', 540, 1520, t, tcd - 0.05, d, { bg: MINT, size: 54, rot: -0.03 });
  vignette(c, 0.15);
};

// 6: flip-flop ✗ vs closed shoe ✓ (+ never loose under the pedals)
SC.shoes = (c, p) => {
  const { t, d, T } = p, tcz = p.w('cerrado'), tsj = p.w('sujete'), tn = p.w('nunca');
  sky(c, '#FFF4E4', '#F6E3CC');
  const slide = E.out(seg(t, 0, 0.6));
  c.save(); c.translate(-80 * (1 - slide), 0); card(c, 290, 1060, 420, 520, { bg: '#FFFFFF' }); flipflop(c, 290, 1040, 1.15, -0.25); check(c, 430, 860, 46, false, t, 0.35); c.restore();
  c.save(); c.translate(80 * (1 - slide), 0); card(c, 790, 1060, 420, 520, { bg: '#FFFFFF' }); shoe(c, 790, 1080, 1.25); check(c, 930, 860, 46, true, t, tcz); c.restore();
  label(c, 'CERRADO', 790, 1380, t, tcz + 0.05, d, { bg: MINT, size: 44 });
  label(c, 'SUJETA EL PIE', 790, 1470, t, tsj, d, { bg: INK, size: 40 });
  if (t > tn - 0.1) {
    const u = E.back(seg(t, tn - 0.1, tn + 0.3));
    c.save(); c.translate(290, 1420); c.scale(u, u); card(c, 0, 0, 380, 200, { bg: INK, r: 24 });
    rr(c, -40, -60, 80, 60, 10); c.fillStyle = '#596075'; c.fill(); flipflop(c, -10, 20, 0.32, 1.3); check(c, 140, -60, 34, false, t, tn + 0.15);
    c.restore();
    label(c, 'NUNCA SUELTA', 290, 1560, t, tn + 0.2, d, { bg: RED, size: 40 });
  }
  vignette(c, 0.12);
};

// 7–8: on a motorbike closed footwear IS compulsory (since 1 Oct 2026)
SC.moto = (c, p) => {
  const { t, d, T } = p, to = p.w('octubre'), tcz = p.w('calzado'), tob = p.w('obligatorio'), tmo = p.w('moto', 2), tci = p.w('ciclomotor'), tv = p.w('via'), tg = p.w('grave'), te = p.w('200');
  // camera: wide → zoom on the boot → wide again for the fine
  const [z, fx, fy] = keys(t, [[0, 1, 540, 1150], [tcz - 0.1, 1, 540, 1150], [tcz + 0.5, 2.0, 560, 1200], [tmo - 0.3, 2.0, 560, 1200], [tmo + 0.3, 0.9, 540, 1150], [d, 0.92, 540, 1150]]);
  const m = cam(0, 0, 1.0, { oy: 1260 });
  road(c, m, T, 1200);
  c.save(); c.translate(540, 1150); c.scale(z, z); c.translate(-fx, -fy);
  const b = moto(c, 540, 1215, 1.1, T);
  c.restore();
  const bx = 540 + (b.boot[0] - fx) * z, by = 1150 + (b.boot[1] - fy) * z;
  label(c, '1 OCT 2026', 540, 790, t, to - 0.05, tcz - 0.05, { bg: INK, size: 64, rot: -0.04 });
  ring(c, bx + 10 * z, by, 70 * z, t, tcz + 0.4, tmo - 0.3, YEL);
  label(c, 'CALZADO CERRADO', 540, 1480, t, tcz + 0.1, tob - 0.1, { bg: YEL, fg: INK, size: 56, rot: -0.03 });
  if (t < tmo - 0.3) stamp(c, 'OBLIGATORIO', 540, 1500, t, tob, RED, 92, -0.07);
  if (t > tmo - 0.2) {
    const chips = [['MOTO', tmo], ['CICLOMOTOR', tci], ['TODAS LAS VÍAS', tv]];
    chips.forEach(([txt, t0], i) => label(c, txt, [190, 470, 830][i], 1500, t, t0 - 0.05, tg - 0.15, { bg: i === 2 ? MINT : INK, size: 40 }));
    label(c, 'GRAVE', 540, 800, t, tg - 0.05, d, { bg: RED, size: 60, rot: -0.03 });
    if (t > te - 0.05) { const u = E.back(seg(t, te - 0.05, te + 0.35)); c.save(); c.translate(540, 1500); c.scale(u, u); c.rotate(-0.04); card(c, 0, 0, 420, 150, { bg: YEL, r: 30 }); c.fillStyle = INK; c.font = '800 104px Inter'; c.textAlign = 'center'; c.fillText('200 €', 0, 38); c.restore(); }
  }
  vignette(c, 0.18);
};

window.PACK_READY = () => Promise.resolve();
}
