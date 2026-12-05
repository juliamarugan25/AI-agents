/* Scene pack «Los dobles no te dejan aparcar donde quieras» (curio-dobles). Uses window.CU, the coral
   car from the flecha pack and the city street / cards from the claxon pack (spec.uses).
   Captions live at y 380–680; action at 740–1500. */
{
const { W, H, clamp, lerp, E, seg, rnd, keys, shade, rr, lg, rg, cam, P, planeXY, planeXZ, planeYZ, poly, box, softShadow, label, stamp, ring, sky, vignette } = window.CU;
const { car3, CAR, CORAL, INK, MINT, YEL, CREAM, RED } = window.FLECHA;
const { honk, card, check, city, BLUE } = window.CLAXON;
const AMBER = '#FFB938', BUSRED = '#C9463D';

/* ---------- props ---------- */
const blinkOn = T => (T * 2.6) % 1 < 0.5;
// hazard lights: all four corners flash amber together
function hazards(c, m, x, y, T, on = true, lift = 0) {
  if (!on || !blinkOn(T)) return;
  const L = CAR.L, hw = CAR.W / 2;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (const [dx, dy] of [[L / 2 - 6, hw - 28], [L / 2 - 6, -hw + 28], [-L / 2 + 14, hw], [L * 0.16, hw + 4]]) {
    const q = P(m, x + dx, y + dy, 46); q[1] -= lift;
    c.fillStyle = rg(c, q[0], q[1], 0, 70 * m.s, [[0, 'rgba(255,200,80,.85)'], [1, 'rgba(255,185,56,0)']]); c.beginPath(); c.arc(q[0], q[1], 70 * m.s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFE7A8'; c.beginPath(); c.arc(q[0], q[1], 13 * m.s, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
// car drawn lifted by `lift` screen px (tow truck)
function carAt(c, m, o, lift = 0) { const m2 = lift ? { ...m, oy: m.oy - lift } : m; car3(c, m2, o); return m2; }
// driver walking away with a coffee
function walker(c, m, x, y, T, walking) {
  softShadow(c, m, x, y, 70, 50, 8, 0.3, 25);
  const [X, Y] = P(m, x, y, 0), s = m.s, bob = walking ? Math.abs(Math.sin(T * 9)) * 6 * s : 0, sw = walking ? Math.sin(T * 9) * 12 * s : 0;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(X, Y - bob);
  c.strokeStyle = '#2A2F3D'; c.lineWidth = 15 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9 * s, -72 * s); c.lineTo(-9 * s + sw, 0); c.moveTo(9 * s, -72 * s); c.lineTo(9 * s - sw, 0); c.stroke();
  c.fillStyle = lg(c, -32 * s, 0, 32 * s, 0, ['#2F7D6B', '#3FA58C']); rr(c, -32 * s, -170 * s, 64 * s, 108 * s, 26 * s); c.fill();
  c.fillStyle = '#E8B48F'; c.beginPath(); c.arc(0, -196 * s, 26 * s, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3B2A22'; c.beginPath(); c.arc(0, -204 * s, 26 * s, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  // arm + coffee cup
  c.strokeStyle = '#2F7D6B'; c.lineWidth = 14 * s; c.beginPath(); c.moveTo(24 * s, -150 * s); c.lineTo(46 * s, -112 * s); c.stroke();
  c.fillStyle = '#fff'; rr(c, 38 * s, -150 * s, 26 * s, 36 * s, 5 * s); c.fill(); c.fillStyle = '#8A5A3C'; c.fillRect(38 * s, -138 * s, 26 * s, 10 * s);
  c.restore();
}
// hazard-light dashboard button (screen space)
function hazardButton(c, x, y, s, T, pressedAt, t) {
  const pr = t > pressedAt ? 1 - 0.08 * Math.exp(-(t - pressedAt) * 10) : 1, on = t > pressedAt && blinkOn(T);
  c.save(); c.translate(x, y); c.scale(s * pr, s * pr);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 20;
  rr(c, -150, -150, 300, 300, 60); c.fillStyle = lg(c, 0, -150, 0, 150, ['#3B4254', '#1C212D']); c.fill(); c.shadowColor = 'transparent';
  rr(c, -128, -128, 256, 256, 48); c.fillStyle = lg(c, 0, -128, 0, 128, ['#2C3240', '#232836']); c.fill();
  if (on) { c.shadowColor = '#FF4B4B'; c.shadowBlur = 50; }
  const tri = (r, lw, col) => { c.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 12); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
  tri(95, 22, on ? '#FF5A5A' : '#B8363B'); c.shadowColor = 'transparent'; tri(48, 14, on ? '#FF8A8A' : '#9C2F34');
  c.restore();
}
// dashboard arrows ⬅ ➡ blinking green
function arrows(c, y, T, t0, t) {
  if (t < t0) return; const on = blinkOn(T);
  for (const d of [-1, 1]) {
    c.save(); c.translate(540 + d * 300, y); c.scale(d, 1);
    if (on) { c.shadowColor = '#3BE08C'; c.shadowBlur = 40; }
    c.fillStyle = on ? '#3BE08C' : 'rgba(59,224,140,.18)'; c.beginPath(); c.moveTo(70, 0); c.lineTo(10, -55); c.lineTo(10, -24); c.lineTo(-60, -24); c.lineTo(-60, 24); c.lineTo(10, 24); c.lineTo(10, 55); c.closePath(); c.fill();
    c.restore();
  }
}
// «no parking» sign (screen space)
function noParking(c, x, y, r) {
  c.save(); c.translate(x, y);
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
  c.fillStyle = '#E0393E'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = '#1F5FBF'; c.beginPath(); c.arc(0, 0, r * 0.78, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#E0393E'; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(-r * 0.55, -r * 0.55); c.lineTo(r * 0.55, r * 0.55); c.stroke();
  c.restore();
}
// tow truck, rear at x (facing +x), same lane as the car
function towTruck(c, m, x, y, T, boom) {
  const hw = 105;
  softShadow(c, m, x + 330, y + 8, 720, 250, 16, 0.34, 50);
  c.save(); planeXZ(c, m, y - hw + 2); c.fillStyle = '#12151E'; for (const wx of [110, 520]) { c.beginPath(); c.arc(x + wx, 44, 44, 0, Math.PI * 2); c.fill(); } c.restore();
  box(c, m, x + 20, x + 470, y - hw, y + hw, 40, 120, '#F2B632', 12);                // bed
  box(c, m, x + 470, x + 680, y - hw, y + hw, 40, 280, '#E8A21F', 26);              // cab
  c.save(); planeXZ(c, m, y + hw + 1); c.fillStyle = lg(c, 0, 260, 0, 170, ['#5D7393', '#26324A']); rr(c, x + 520, 175, 130, 85, 12); c.fill();
  c.fillStyle = INK; rr(c, x + 60, 62, 380, 30, 8); c.fill();
  c.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { c.fillRect(x + 72 + k * 62, 68, 30, 18); }
  for (const wx of [110, 520]) { c.fillStyle = '#12151E'; c.beginPath(); c.arc(x + wx, 44, 44, 0, Math.PI * 2); c.fill(); c.fillStyle = '#C9CED8'; c.beginPath(); c.arc(x + wx, 44, 22, 0, Math.PI * 2); c.fill(); }
  c.restore();
  // beacon
  const bq = P(m, x + 575, y, 300);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#F28C28'; rr(c, bq[0] - 26 * m.s, bq[1] - 22 * m.s, 52 * m.s, 26 * m.s, 8); c.fill();
  if (blinkOn(T * 1.6)) { c.fillStyle = rg(c, bq[0], bq[1] - 10, 0, 90 * m.s, [[0, 'rgba(255,160,40,.8)'], [1, 'rgba(255,160,40,0)']]); c.beginPath(); c.arc(bq[0], bq[1] - 10, 90 * m.s, 0, Math.PI * 2); c.fill(); }
  c.restore();
  // boom from the bed to the hook at the rear (boom 0..1 lowers/raises)
  const a = P(m, x + 200, y + 20, 130), b = P(m, x - 40, y + 20, 70 + boom * 130);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = '#3A4050'; c.lineCap = 'round'; c.lineWidth = 26 * m.s; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  c.lineWidth = 8 * m.s; c.strokeStyle = '#8D96A8'; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0], b[1] + 50 * m.s); c.stroke(); c.restore();
}
// parked row along the near kerb
const PARKED = [[-1500, '#7FB3D5'], [-1000, '#9AD3A9'], [-480, BLUE], [520, '#F4D35E'], [1040, '#B39DDB'], [1560, '#7FB3D5']];
function parkedRow(c, m, skip) { for (const [x, col] of PARKED) if (x !== skip) car3(c, m, { x, y: 190, color: col }); }

/* ================= scenes ================= */
const SC = window.SCENES;

// 1–2 (+10 loop): the coral car double-parks with the hazards on
SC.street = (c, p) => {
  const { t, d, T, mode } = p, hook = !mode, loop = mode === 'loop';
  const arrive = hook ? E.out(seg(t, 0, 1.1)) : 1, carX = lerp(-700, 0, arrive);
  let cs, ccx;
  if (hook) [cs, ccx] = keys(t, [[0, 1.5, -300], [1.1, 1.38, 40], [d, 1.22, 80]], E.out);
  else if (mode === 'shield') [cs, ccx] = keys(t, [[0, 1.22, 80], [d, 1.34, 20]], E.sine);
  else [cs, ccx] = keys(t, [[0, 1.22, 60], [d, 1.34, 20]], E.sine);
  const m = cam(ccx, 0, cs, { oy: 1200 });
  city(c, m, T, {});
  parkedRow(c, m);
  car3(c, m, { x: carX, y: -10, color: CORAL });
  const hzOn = !hook || t > 1.0;
  hazards(c, m, carX, -10, T, hzOn);
  // driver gets out and walks off (hook) / already gone (later)
  const tOut = hook ? Math.max(1.3, p.w('dobles') - 0.1) : -10;
  if (hook && t > tOut) { const u = t - tOut; walker(c, m, carX + 60 + u * 260, 150 + Math.min(u, 0.5) * 300, T, true); }
  if (hook) {
    label(c, '¡OYE, OYE, OYE!', 540, 790, t, -1, p.w('sabias') - 0.1, { bg: RED, size: 76, rot: -0.04 + 0.03 * Math.sin(t * 30) * Math.exp(-t * 3) });
    label(c, '¿SABÍAS QUE…?', 540, 790, t, p.w('sabias') - 0.05, p.w('donde') - 0.1, { bg: YEL, fg: INK, size: 78, rot: -0.04 });
    label(c, 'UN MINUTITO ☕', 760, 1460, t, tOut + 0.4, d, { bg: '#fff', fg: INK, size: 48, rot: 0.04 });
    stamp(c, '¡MITO!', 540, 800, t, p.w('donde'), RED, 110, -0.08);
  } else if (mode === 'shield') {
    const te = p.w('escudo'), tn = p.w('no');
    if (t > te - 0.2 && t < tn + 0.05) {             // magic bubble
      const u = E.back(seg(t, te - 0.2, te + 0.3)), q = P(m, 0, -10, 60);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(q[0], q[1]); c.scale(u, u * 0.8);
      c.fillStyle = rg(c, 0, 0, 120, 340, [[0, 'rgba(140,220,255,.05)'], [0.8, 'rgba(140,220,255,.28)'], [1, 'rgba(200,240,255,.7)']]);
      c.beginPath(); c.arc(0, 0, 340 * m.s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 340 * m.s, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + T * 1.5, r = 300 * m.s * (0.4 + rnd(i) * 0.6); c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(T * 6 + i)) + ')'; c.font = '700 34px Inter'; c.fillText('✦', Math.cos(a) * r, Math.sin(a) * r); }
      c.restore();
    }
    if (t > tn) {                                    // shards
      const q = P(m, 0, -10, 60), a = t - tn;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(1 - a / 0.9);
      for (let i = 0; i < 26; i++) { const ang = rnd(i) * Math.PI * 2, r = 300 + a * 700 * (0.6 + rnd(i + 5)); c.fillStyle = 'rgba(190,235,255,.9)'; c.save(); c.translate(q[0] + Math.cos(ang) * r, q[1] + Math.sin(ang) * r * 0.8 + a * a * 600); c.rotate(a * 6 + i); c.beginPath(); c.moveTo(0, -18); c.lineTo(14, 10); c.lineTo(-12, 12); c.closePath(); c.fill(); c.restore(); }
      c.restore();
    }
    label(c, '🛡️ ESCUDO MÁGICO', 540, 790, t, te - 0.05, tn - 0.1, { bg: '#fff', fg: INK, size: 56, rot: -0.03 });
    stamp(c, 'NO', 540, 800, t, tn, RED, 130, -0.08);
  } else {
    label(c, 'DILE ESTO 👉', 540, 800, t, p.w('decirle') - 0.05, d, { bg: YEL, fg: INK, size: 66, rot: -0.04 });
  }
  vignette(c, 0.18);
};

// 3–4: what the hazard lights are for / they don't make it legal
SC.button = (c, p) => {
  const { t, d, T, mode } = p;
  sky(c, '#1B2234', '#0D111C');
  c.save(); c.globalAlpha = 0.12; c.strokeStyle = '#6E7FA8'; c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.restore();
  if (!mode) {
    const s = keys(t, [[0, 1.25], [0.6, 1.0], [d, 0.92]], E.out)[0];
    arrows(c, 1430, T, 0.15, t);
    hazardButton(c, 540, 1080, s, T, 0.15, t);
    label(c, 'LUZ DE EMERGENCIA', 540, 800, t, p.w('emergencia') - 0.1, p.w('averia') - 0.15, { bg: RED, size: 58, rot: -0.03 });
    const chips = [['🔧 AVERÍA', 'averia', 260], ['💥 ACCIDENTE', 'accidente', 780], ['🛣️ PARADO EN AUTOVÍA', 'inmovilizado', 540]];
    chips.forEach(([txt, w, x], i) => label(c, txt, x, i < 2 ? 790 : 900, t, p.w(w) - 0.05, d, { bg: i === 2 ? YEL : '#fff', fg: INK, size: 46, rot: i === 1 ? 0.04 : -0.03 }));
    label(c, 'ART. 109 Y 130 RGC', 540, 1560, t, p.w('peligro') - 0.05, d, { bg: MINT, size: 38 });
  } else {
    const tp = p.w('permitido');
    hazardButton(c, 250, 1050, 0.62, T, -1, t);
    c.fillStyle = '#fff'; c.font = '800 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', 540, 1050);
    noParking(c, 830, 1050, 140);
    const u = E.back(seg(t, tp - 0.1, tp + 0.3));
    if (t > tp - 0.1) { c.save(); c.translate(540, 1330); c.scale(u, u); c.fillText('=', 0, -10); c.restore(); }
    stamp(c, 'PROHIBIDO', 540, 1470, t, tp + 0.25, RED, 100, -0.06);
    label(c, '¿PERMITIDO?', 540, 800, t, tp - 0.1, d, { bg: '#fff', fg: INK, size: 60, rot: -0.03 });
    check(c, 820, 790, 48, false, t, tp + 0.25);
  }
  vignette(c, 0.25);
};

// 5: double parking — getting out turns a stop into parking
SC.double = (c, p) => {
  const { t, d, T } = p, te = p.w('estacionar'), tb = p.w('bajas'), tpa = p.w('parada');
  const [cs, ccx] = keys(t, [[0, 1.2, 0], [d, 1.3, -120]], E.sine);
  const m = cam(ccx, 0, cs, { oy: 1200 });
  city(c, m, T, {});
  parkedRow(c, m);
  car3(c, m, { x: 0, y: -10, color: CORAL });
  hazards(c, m, 0, -10, T);
  // the trapped blue car honks
  const nose = P(m, -480 + 230, 210, 60);
  honk(c, nose[0], nose[1], t, te + 0.2, te + 1.2, { k: 0.8 });
  if (t > tb - 0.1) { const u = t - tb + 0.1; walker(c, m, 60 + u * 240, 150 + Math.min(u, 0.5) * 300, T, true); }
  label(c, 'PROHIBIDO ESTACIONAR', 540, 790, t, te - 0.1, tpa - 0.15, { bg: RED, size: 54, rot: -0.03 });
  label(c, 'PARADA = < 2 MIN SIN BAJARTE', 540, 790, t, tpa - 0.05, d, { bg: '#fff', fg: INK, size: 42, rot: -0.03 });
  label(c, 'TE BAJAS = ESTACIONAS', 540, 1470, t, tpa + 0.5, d, { bg: INK, size: 50, rot: -0.03 });
  label(c, 'ART. 94.2.G RGC', 900, 1580, t, te, d, { bg: MINT, size: 30 });
  vignette(c, 0.18);
};

// 6: the fine
SC.ticket = (c, p) => {
  const { t, d } = p, tg = p.w('grave'), tc = p.w('200');
  sky(c, '#E9EEF5', '#D5DDE8');
  const [r, y0] = keys(t, [[0, 0.12, 1700], [0.5, -0.04, 1060], [d, -0.02, 1040]], E.out);
  c.save(); c.translate(540, y0); c.rotate(r);
  card(c, 0, 0, 760, 560, { bg: '#FFFDF7' });
  c.fillStyle = '#1D4ED8'; rr(c, -380, -280, 760, 110, 26); c.fill(); c.fillRect(-380, -210, 760, 40);
  c.fillStyle = '#fff'; c.font = '800 48px Inter'; c.textAlign = 'center'; c.fillText('DENUNCIA', 0, -208);
  c.textAlign = 'left'; c.fillStyle = '#7A8399'; c.font = '700 26px Inter'; c.fillText('HECHO', -320, -110); c.fillText('NORMA', -320, 60);
  c.fillStyle = INK; c.font = '700 36px Inter'; c.fillText('Estacionar en doble fila', -320, -62); c.fillText('sin conductor', -320, -16); c.fillText('Art. 91.2.h RGC', -320, 110);
  c.restore();
  label(c, 'GRAVE', 300, 1430, t, tg - 0.05, d, { bg: RED, size: 56, rot: -0.04 });
  if (t > tc - 0.05) { const u = E.back(seg(t, tc - 0.05, tc + 0.35)); c.save(); c.translate(700, 1440); c.scale(u, u); c.rotate(-0.05); card(c, 0, 0, 420, 150, { bg: YEL, r: 30 }); c.fillStyle = INK; c.font = '800 88px Inter'; c.textAlign = 'center'; c.fillText('200 €', 0, 32); c.restore(); }
  vignette(c, 0.15);
};

// 7: bus lane, pedestrian crossing, disabled bay — not even stopping
SC.bus = (c, p) => {
  const { t, d, T } = p, tb = p.w('bus'), tp = p.w('peatones'), td = p.w('discapacidad'), tr = p.w('parar');
  const m = cam(-40, 0, 1.05, { oy: 1180 });
  city(c, m, T, { crossX: 420 });
  c.save(); planeXY(c, m, 0); c.fillStyle = 'rgba(201,70,61,.55)'; c.fillRect(m.cx - 3000, 60, 6000, 240); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(m.cx - 3000, 56, 6000, 8); c.restore();
  car3(c, m, { x: 260, y: 180, color: CORAL });
  hazards(c, m, 260, 180, T);
  // the bus arrives behind and has to stop
  const bx = lerp(-1500, -520, E.out(seg(t, 0.2, 1.8)));
  c.save(); planeXZ(c, m, 86); c.fillStyle = '#12151E'; for (const wx of [-300, 140]) { c.beginPath(); c.arc(bx + wx, 46, 46, 0, Math.PI * 2); c.fill(); } c.restore();
  box(c, m, bx - 420, bx + 260, 85, 285, 40, 330, BUSRED, 24, { east: '#8E2E28' });
  c.save(); planeYZ(c, m, bx + 260.5); c.fillStyle = lg(c, 0, 300, 0, 160, ['#6F86A8', '#2A3650']); rr(c, 105, 160, 160, 140, 14); c.fill();
  c.fillStyle = '#FFD233'; rr(c, 120, 304, 130, 20, 5); c.fill(); c.restore();
  c.save(); planeXZ(c, m, 286); c.fillStyle = '#12151E'; for (const wx of [-300, 140]) { c.beginPath(); c.arc(bx + wx, 46, 46, 0, Math.PI * 2); c.fill(); c.fillStyle = '#C9CED8'; c.beginPath(); c.arc(bx + wx, 46, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = '#12151E'; } c.restore();
  c.save(); planeXZ(c, m, 286); c.fillStyle = lg(c, 0, 300, 0, 200, ['#5D7393', '#26324A']); for (let k = 0; k < 5; k++) { rr(c, bx - 390 + k * 125, 190, 100, 100, 10); c.fill(); } c.restore();
  const bn = P(m, bx + 260, 200, 120); honk(c, bn[0], bn[1], t, 1.6, 2.6, { k: 0.9 });
  label(c, '🚌 CARRIL BUS', 540, 790, t, tb - 0.05, tp - 0.1, { bg: BUSRED, size: 54, rot: -0.03 });
  label(c, '🚶 PASO DE PEATONES', 540, 790, t, tp - 0.05, td - 0.1, { bg: '#fff', fg: INK, size: 50, rot: 0.03 });
  label(c, '♿ PLAZA DE DISCAPACIDAD', 540, 790, t, td - 0.05, tr - 0.1, { bg: '#1F5FBF', size: 48, rot: -0.03 });
  stamp(c, 'NI PARAR', 540, 800, t, tr, RED, 110, -0.07);
  label(c, 'ART. 94.1 RGC', 540, 1500, t, tb, d, { bg: MINT, size: 36 });
  vignette(c, 0.16);
};

// 8: the tow truck takes it away, hazards still blinking
SC.grua = (c, p) => {
  const { t, d, T } = p, tl = p.w('llevar'), tp = p.w('puestos');
  const arrive = E.out(seg(t, 0, 1.2)), lift = E.io(seg(t, tl - 0.2, tl + 0.5)), go = E.in(seg(t, tl + 0.6, d + 0.4));
  const carX = go * 1300, tx = lerp(1700, 260, arrive) + go * 1300;
  const m = cam(250 + go * 900, 0, 1.0, { oy: 1200 });
  city(c, m, T, {});
  for (const [x, col] of PARKED) if (x < 0) car3(c, m, { x, y: 190, color: col });
  const lp = lift * 130 * m.s * m.zf; carAt(c, m, { x: carX, y: -10, color: CORAL }, lp);
  hazards(c, m, carX, -10, T, true, lp);
  towTruck(c, m, tx, -10, T, lift);
  label(c, '🚨 GRÚA', 540, 790, t, 0.3, tp - 0.15, { bg: AMBER, fg: INK, size: 60, rot: -0.03 });
  label(c, '…CON LOS DOBLES PUESTOS 🙃', 540, 790, t, tp - 0.05, d, { bg: '#fff', fg: INK, size: 46, rot: -0.03 });
  label(c, 'ART. 105 LSV', 540, 1500, t, tl, d, { bg: MINT, size: 36 });
  vignette(c, 0.16);
};

// 9: follow Marchas
SC.cta = (c, p) => {
  const { t, d, T } = p, tm = p.w('marchas'), tt = p.w('teorico');
  sky(c, '#FCE3D3', '#F4EEE6');
  c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 14; i++) { c.fillStyle = [CORAL, YEL, MINT][i % 3]; c.beginPath(); c.arc(rnd(i) * W, (rnd(i + 7) * H + T * 40 * (0.5 + rnd(i + 2))) % H, 10 + rnd(i + 4) * 22, 0, Math.PI * 2); c.fill(); } c.restore();
  const u = E.back(seg(t, 0, 0.4));
  c.save(); c.translate(540, 1100); c.scale(u, u);
  card(c, 0, 0, 820, 640, { bg: '#fff', r: 44 });
  c.fillStyle = CORAL; c.beginPath(); c.arc(0, -170, 110, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff'; c.font = '700 130px Grotesk'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', 0, -162);
  c.fillStyle = INK; c.font = '800 56px Inter'; c.fillText('Marchas', 0, -10);
  c.fillStyle = '#7A8399'; c.font = '700 36px Inter'; c.fillText('@marchasteorico', 0, 50);
  const tapped = t > tm + 0.15, pulse = tapped ? 1 : 1 + 0.04 * Math.sin(t * 9);
  c.save(); c.translate(0, 190); c.scale(pulse, pulse); rr(c, -230, -60, 460, 120, 60); c.fillStyle = tapped ? '#E7EBF2' : RED; c.fill();
  c.fillStyle = tapped ? INK : '#fff'; c.font = '800 50px Inter'; c.fillText(tapped ? 'SIGUIENDO ✓' : 'SEGUIR', 0, 4); c.restore();
  c.restore();
  // finger taps the button
  if (t > tm - 0.5 && t < tm + 0.8) { const k = seg(t, tm - 0.5, tm + 0.1), y = lerp(1600, 1330, E.out(k)) + (t > tm + 0.1 ? 20 : 0); c.save(); c.font = '130px sans-serif'; c.textAlign = 'center'; c.fillText('👆', 600, y); c.restore(); }
  stamp(c, 'TEÓRICO APROBADO', 540, 1530, t, tt + 0.1, '#1E9E6A', 72, -0.06);
  vignette(c, 0.12);
};

window.PACK_READY = () => Promise.resolve();
}
