/* Scene pack «¿Cuándo puedes tocar el claxon?» (curio-claxon). Uses window.CU and the coral car
   from the flecha pack (spec.uses: ["flecha"]). Captions live at y 380–680; action at 740–1500. */
{
const { W, H, clamp, lerp, E, seg, rnd, keys, shade, rr, lg, rg, cam, P, planeXY, planeXZ, planeYZ, poly, box, softShadow, label, stamp, ring, sky, vignette } = window.CU;
const { car3, cloud, CORAL, INK, MINT, YEL, CREAM, RED } = window.FLECHA;
const BLUE = '#4C7BD9';

/* ---------- props ---------- */
// horn sound waves: arcs leaving the front of a car (screen point), while `on`
function honk(c, x, y, t, t0, t1, o = {}) {
  if (t < t0 || t > t1 + 0.6) return;
  const k = o.k || 1, col = o.col || YEL;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = ((t - t0) * 1.8 + i / 4) % 1; if (t - t0 < i * 0.12) continue;
    if (t > t1 && a < (t - t1) * 1.8) continue;
    c.globalAlpha = (1 - a) * 0.95; c.strokeStyle = col; c.lineWidth = 12 * (1 - a * 0.5);
    c.beginPath(); c.arc(x, y, (40 + a * 190) * k, -0.75, 0.75); c.stroke();
  }
  c.restore();
}
function hornIcon(c, x, y, s, col = INK) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.moveTo(-60, -22); c.lineTo(-20, -22); c.lineTo(40, -60); c.lineTo(40, 60); c.lineTo(-20, 22); c.lineTo(-60, 22); c.closePath(); c.fill();
  c.strokeStyle = col; c.lineWidth = 12; c.lineCap = 'round'; for (const r of [70, 100]) { c.beginPath(); c.arc(20, 0, r, -0.6, 0.6); c.stroke(); }
  c.restore();
}
function card(c, x, y, w, h, o = {}) {
  c.save(); c.shadowColor = 'rgba(10,15,35,.32)'; c.shadowBlur = 40; c.shadowOffsetY = 18;
  rr(c, x - w / 2, y - h / 2, w, h, o.r ?? 26); c.fillStyle = o.bg || '#FFFFFF'; c.fill(); c.restore();
}
function check(c, x, y, r, ok, t, t0) {
  if (t < t0) return; const u = E.back(seg(t, t0, t0 + 0.3));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y); c.scale(u, u);
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = ok ? MINT : RED; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = '#fff'; c.lineWidth = r * 0.22; c.lineCap = 'round'; c.beginPath();
  if (ok) { c.moveTo(-r * 0.42, 0); c.lineTo(-r * 0.1, r * 0.32); c.lineTo(r * 0.45, -r * 0.3); } else { c.moveTo(-r * 0.36, -r * 0.36); c.lineTo(r * 0.36, r * 0.36); c.moveTo(r * 0.36, -r * 0.36); c.lineTo(-r * 0.36, r * 0.36); }
  c.stroke(); c.restore();
}
// city street: buildings at the back, pavements, asphalt along x, crosswalk, traffic light
function city(c, m, T, o = {}) {
  sky(c, o.dusk ? '#F7C59F' : '#B6E0F2', '#F1E9DF');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 3; i++) cloud(c, ((rnd(i) * 1400 + T * (12 + i * 5)) % 1500) - 200, 130 + i * 80, 0.6 + rnd(i + 3) * 0.4); c.restore();
  const X0 = m.cx - 3000;
  c.save(); planeXY(c, m, 0);
  c.fillStyle = '#E3DDD3'; c.fillRect(X0, -900, 6000, 620);                       // back pavement
  c.fillStyle = lg(c, 0, -280, 0, 300, ['#5B6274', '#4A5061']); c.fillRect(X0, -280, 6000, 580);
  c.fillStyle = '#E3DDD3'; c.fillRect(X0, 300, 6000, 900);                         // front pavement
  c.fillStyle = 'rgba(255,255,255,.8)'; for (let k = -12; k < 12; k++) c.fillRect(Math.floor(m.cx / 260) * 260 + k * 260, 6, 140, 10);
  if (o.crossX != null) { c.fillStyle = 'rgba(255,255,255,.92)'; for (let k = 0; k < 7; k++) c.fillRect(o.crossX, -260 + k * 80, 120, 46); }
  c.restore();
  // buildings
  const cols = ['#F2C6A0', '#B9D7E8', '#F4E3B5', '#CFE5D1', '#E9C3C8'];
  for (let k = -6; k < 7; k++) {
    const bx = Math.floor(m.cx / 380) * 380 + k * 380, hgt = 360 + rnd(k + 40) * 280, col = cols[((k % 5) + 5) % 5];
    box(c, m, bx - 170, bx + 170, -900, -720, 0, hgt, col, 8);
    c.save(); planeXZ(c, m, -720); c.fillStyle = 'rgba(60,80,110,.55)';
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) if (90 + r * 90 < hgt - 60) { rr(c, bx - 130 + q * 95, 90 + r * 90, 60, 56, 6); c.fill(); }
    c.restore();
  }
}
function trafficLight(c, m, x, y, state) {   // state: 'red' | 'green'
  box(c, m, x - 8, x + 8, y - 8, y + 8, 0, 300, '#3A4050', 4);
  box(c, m, x - 30, x + 30, y - 10, y + 10, 300, 470, '#2A2F3D', 10);
  c.save(); planeXZ(c, m, y + 10.5);
  [['red', 430, '#FF4B4B'], ['amber', 385, '#FFB938'], ['green', 340, '#3BE08C']].forEach(([k, z, col]) => {
    const on = k === state; c.fillStyle = on ? col : 'rgba(255,255,255,.12)'; if (on) { c.shadowColor = col; c.shadowBlur = 30; }
    c.beginPath(); c.arc(x, z, 17, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  });
  c.restore();
}

/* ================= scenes ================= */
const SC = window.SCENES;

// 1–3 (+8 loop): at the traffic light
SC.city = (c, p) => {
  const { t, d, T, mode } = p, loop = mode === 'loop';
  let cs, ccx;
  if (mode === 'green') [cs, ccx] = keys(t, [[0, 1.02, 60], [d, 1.14, 120]], E.sine);
  else if (mode === 'party') [cs, ccx] = keys(t, [[0, 1.1, 40], [d, 1.0, 40]], E.sine);
  else [cs, ccx] = keys(t, [[0, 1.25, 20], [0.8, 1.06, 50], [d, 1.0, 60]], E.out);
  const m = cam(ccx, 0, cs, { oy: 1190 });
  city(c, m, T, { crossX: 520, dusk: mode === 'party' });
  const light = mode === 'green' ? (t > p.w('verde') - 0.2 ? 'green' : 'red') : 'red';
  trafficLight(c, m, 430, -330, light);
  const ahead = car3(c, m, { x: 260, y: 20, color: BLUE });
  // the coral car rolls up behind
  const cx = mode ? -230 : lerp(-650, -230, E.out(seg(t, 0, 1.0)));
  car3(c, m, { x: cx, y: 20, color: CORAL });
  const nose = P(m, cx + 230, 40, 60);
  if (!mode) {
    honk(c, nose[0], nose[1], t, p.w('claxon') - 0.05, p.w('claxon') + 0.9);
    label(c, '¡OYE, OYE, OYE!', 540, 790, t, -1, p.w('sabias') - 0.1, { bg: RED, size: 76, rot: -0.04 + 0.03 * Math.sin(t * 30) * Math.exp(-t * 3) });
    label(c, '¿SABÍAS QUE…?', 540, 790, t, p.w('sabias') - 0.05, p.w('claxon') - 0.1, { bg: YEL, fg: INK, size: 78, rot: -0.04 });
    stamp(c, 'PROHIBIDO', 540, 800, t, p.w('prohibido'), RED, 100, -0.07);
    label(c, 'SALVO 3 CASOS', 540, 1480, t, p.w('tres') - 0.05, d, { bg: INK, size: 56, rot: -0.03 });
  } else if (mode === 'green') {
    const tv = p.w('verde'), tp = p.w('prohibido'), ti = p.w('inmotivado');
    honk(c, nose[0], nose[1], t, p.w('pitar') + 0.1, tv + 1.6);
    label(c, '¡VERDE!', 820, 800, t, tv - 0.1, tp - 0.1, { bg: MINT, size: 54, rot: 0.04 });
    stamp(c, 'PROHIBIDO', 540, 800, t, tp, RED, 100, -0.07);
    label(c, 'USO «INMOTIVADO»', 540, 1480, t, ti - 0.05, d, { bg: INK, size: 52, rot: -0.03 });
  } else if (mode === 'party') {
    const ts = p.w('saludar'), tc = p.w('celebrar'), tt = p.w('tampoco');
    honk(c, nose[0], nose[1], t, ts - 0.1, tc + 0.9, { col: '#FF8FB1' });
    // confetti from the honk
    if (t > tc - 0.1) { c.save(); for (let i = 0; i < 40; i++) { const a = (t - tc) * (0.6 + rnd(i) * 0.6), x = nose[0] + (rnd(i + 3) - 0.3) * 600 * Math.min(1, a), y = nose[1] - 300 * Math.sin(Math.min(1, a) * 2.2) + 500 * a * a; c.fillStyle = [YEL, RED, MINT, BLUE, '#FF8FB1'][i % 5]; c.save(); c.translate(x, y); c.rotate(a * 8 + i); c.fillRect(-8, -4, 16, 8); c.restore(); } c.restore(); }
    label(c, '👋 SALUDAR', 300, 790, t, ts - 0.05, tt - 0.1, { bg: '#fff', fg: INK, size: 46, rot: -0.05 });
    label(c, '🎉 CELEBRAR', 780, 790, t, tc - 0.05, tt - 0.1, { bg: '#fff', fg: INK, size: 46, rot: 0.04 });
    stamp(c, 'TAMPOCO', 540, 800, t, tt, RED, 96, -0.07);
  } else {   // loop: back to the start of the hook
    honk(c, nose[0], nose[1], t, p.w('pitar') - 0.1, p.w('pitar') + 0.7);
    label(c, 'PIENSA EN ESTO 👉', 540, 800, t, p.w('piensa') - 0.05, d, { bg: YEL, fg: INK, size: 64, rot: -0.04 });
  }
  vignette(c, 0.18);
};

// 4: the three cases (board), case 1 = avoid an accident
const CASES = [['⚠️', 'EVITAR UN', 'ACCIDENTE'], ['↗️', 'AVISAR QUE', 'ADELANTAS*'], ['🚑', 'URGENCIA', 'MUY GRAVE']];
function caseCards(c, t, act, ts) {
  CASES.forEach(([ic, a, b], i) => {
    const t0 = ts[i]; if (t < t0) return;
    const u = E.back(seg(t, t0, t0 + 0.35)), on = i === act, y = 860 + i * 230;
    c.save(); c.translate(540, y); c.scale(u * (on ? 1.04 : 0.96), u * (on ? 1.04 : 0.96));
    card(c, 0, 0, 820, 190, { bg: on ? YEL : '#FFFFFF', r: 30 });
    c.fillStyle = INK; c.beginPath(); c.arc(-320, 0, 62, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = '800 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), -320, 4);
    c.font = '64px sans-serif'; c.fillText(ic, 300, 4);
    c.fillStyle = INK; c.textAlign = 'left'; c.font = '800 44px Inter'; c.fillText(a, -220, -26); c.fillText(b, -220, 30);
    c.restore();
  });
}
SC.cases = (c, p) => {
  const { t, d } = p;
  sky(c, '#1B2B52', '#0F1A33');
  c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#6E8CC8'; c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  const tr = p.w('tres'), tu = p.w('uno');
  caseCards(c, t, t > tu ? 0 : -1, [tr - 0.05, tr + 0.25, tr + 0.5]);
  label(c, 'ART. 110 RGC', 540, 1540, t, p.w('reglamento') - 0.05, d, { bg: MINT, size: 46 });
  vignette(c, 0.25);
};

// 5: case 2 — outside built-up areas, to warn you're overtaking (not in town)
SC.overtake = (c, p) => {
  const { t, d, T } = p, ta = p.w('adelantar'), tc = p.w('ciudad');
  sky(c, '#AFDDF0', '#EFE7DC');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 4; i++) cloud(c, ((rnd(i) * 1400 + T * (14 + i * 5)) % 1500) - 200, 140 + i * 70, 0.7 + rnd(i + 3) * 0.5); c.restore();
  const carX = T * 700, slow = T * 420;
  const pass = E.io(seg(t, ta - 0.2, ta + 1.9));
  const myX = slow - 520 + pass * 1400, myY = lerp(140, -140, clamp(Math.sin(Math.PI * pass) * 1.6));
  const vx0 = slow + 120, m = cam((myX + vx0) / 2, 0, 0.9, { oy: 1220 });
  c.save(); planeXY(c, m, 0); const X0 = m.cx - 3000;
  c.fillStyle = lg(c, 0, -900, 0, 900, ['#A7D7B5', '#8CC9A0']); c.fillRect(X0, -900, 6000, 2600);
  c.fillStyle = lg(c, 0, -300, 0, 300, ['#5B6274', '#474D5D']); c.fillRect(X0, -300, 6000, 600);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(X0, -290, 6000, 8); c.fillRect(X0, 286, 6000, 8);
  for (let k = -16; k < 16; k++) c.fillRect(Math.floor(m.cx / 300) * 300 + k * 300, -4, 170, 10);
  c.restore();
  // the slow van ahead (a box truck) and our car
  const vx = slow + 120, van = () => car3(c, m, { x: vx, y: 140, color: BLUE });   // the slow car ahead
  if (myY < 40) { car3(c, m, { x: myX, y: myY, color: CORAL }); van(); } else { van(); car3(c, m, { x: myX, y: myY, color: CORAL }); }   // far lane → behind the van
  const nose = P(m, myX + 230, myY + 20, 60);
  honk(c, nose[0], nose[1], t, ta - 0.1, ta + 0.8);
  label(c, 'FUERA DE POBLADO', 540, 800, t, p.w('fuera') - 0.05, tc - 0.15, { bg: MINT, size: 54, rot: -0.03 });
  if (t < tc) check(c, 860, 800, 44, true, t, ta);
  if (t > tc + 0.1) { label(c, 'EN CIUDAD', 540, 800, t, tc + 0.1, d, { bg: INK, size: 54, rot: -0.03 }); check(c, 760, 800, 44, false, t, tc + 0.35); }
  vignette(c, 0.16);
};

// 6: case 3 — serious emergency: horn in bursts, hazard lights, waving a handkerchief
SC.urgent = (c, p) => {
  const { t, d, T } = p, th = p.w('herido'), ti = p.w('intermitente'), tl = p.w('emergencia'), tp = p.w('panuelo');
  const m = cam(T * 760 + 60, 0, 1.08, { oy: 1200 });
  city(c, m, T, {});
  const x = T * 760; car3(c, m, { x, y: 20, color: CORAL });
  // hazard lights blinking (both indicators)
  if (t > tl - 0.1 && Math.floor(T * 3) % 2 === 0) for (const [dx, dz] of [[-210, 44], [210, 44]]) { const q = P(m, x + dx, 118, dz); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#FFB938'; c.shadowColor = '#FFB938'; c.shadowBlur = 40; c.beginPath(); c.arc(q[0], q[1], 16, 0, Math.PI * 2); c.fill(); c.restore(); }
  // horn in bursts
  const nose = P(m, x + 230, 40, 60);
  for (let k = 0; k < 6; k++) honk(c, nose[0], nose[1], t, ti + k * 0.55, ti + k * 0.55 + 0.25);
  // handkerchief waving from the window
  if (t > tp - 0.2) {
    const w0 = P(m, x + 40, 118, 125), u = E.back(seg(t, tp - 0.2, tp + 0.2));
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(w0[0], w0[1]); c.scale(u, u);
    c.strokeStyle = '#EDB894'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-10, -90); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-10, -90);
    for (let i = 0; i <= 10; i++) c.lineTo(-10 - i * 9, -90 - 40 + Math.sin(T * 12 + i * 0.7) * 10 * (i / 10)); for (let i = 10; i >= 0; i--) c.lineTo(-10 - i * 9, -90 + 30 + Math.sin(T * 12 + i * 0.7 + 0.5) * 10 * (i / 10)); c.closePath();
    c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 10; c.fill(); c.restore();
  }
  label(c, '🚑 HERIDO A BORDO', 540, 790, t, th - 0.1, ti - 0.1, { bg: RED, size: 50, rot: -0.03 });
  label(c, 'CLAXON INTERMITENTE', 540, 790, t, ti - 0.05, tp - 0.15, { bg: YEL, fg: INK, size: 48, rot: -0.03 });
  label(c, '+ LUZ DE EMERGENCIA', 540, 1480, t, tl - 0.05, d, { bg: INK, size: 46 });
  label(c, 'O UN PAÑUELO', 540, 790, t, tp - 0.05, d, { bg: '#fff', fg: INK, size: 54, rot: -0.04 });
  label(c, 'ART. 70 RGC', 900, 1580, t, 0.3, d, { bg: MINT, size: 32 });
  vignette(c, 0.16);
};

// 7: the fine
SC.fine = (c, p) => {
  const { t, d } = p, tl = p.w('leve'), tc = p.w('100');
  sky(c, '#E9EEF5', '#D5DDE8');
  const [r, y0] = keys(t, [[0, 0.12, 1700], [0.5, -0.04, 1060], [d, -0.02, 1040]], E.out);
  c.save(); c.translate(540, y0); c.rotate(r);
  card(c, 0, 0, 760, 560, { bg: '#FFFDF7' });
  c.fillStyle = '#1D4ED8'; rr(c, -380, -280, 760, 110, 26); c.fill(); c.fillRect(-380, -210, 760, 40);
  c.fillStyle = '#fff'; c.font = '800 48px Inter'; c.textAlign = 'center'; c.fillText('DENUNCIA', 0, -208);
  c.textAlign = 'left'; c.fillStyle = '#7A8399'; c.font = '700 26px Inter'; c.fillText('HECHO', -320, -110); c.fillText('NORMA', -320, 60);
  c.fillStyle = INK; c.font = '700 36px Inter'; c.fillText('Uso inmotivado del', -320, -62); c.fillText('avisador acústico', -320, -16); c.fillText('Art. 110 RGC', -320, 110);
  hornIcon(c, 230, 120, 0.6, '#1D4ED8');
  c.restore();
  label(c, 'LEVE', 300, 1430, t, tl - 0.05, d, { bg: INK, size: 56, rot: -0.04 });
  if (t > tc - 0.05) { const u = E.back(seg(t, tc - 0.05, tc + 0.35)); c.save(); c.translate(700, 1440); c.scale(u, u); c.rotate(-0.05); card(c, 0, 0, 460, 150, { bg: YEL, r: 30 }); c.fillStyle = INK; c.font = '800 84px Inter'; c.textAlign = 'center'; c.fillText('≤ 100 €', 0, 30); c.restore(); }
  vignette(c, 0.15);
};

window.CLAXON = { honk, hornIcon, card, check, city, trafficLight, BLUE };
window.PACK_READY = () => Promise.resolve();
}
