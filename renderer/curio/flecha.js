/* Scene pack «La flechita del depósito» (curio-flecha-deposito). Uses window.CU from curio.html.
   Palette: coral car, cream ground, ink, mint station, yellow highlights. Same car, pump and
   dashboard in every scene. Scenes get p = {t, d, T, mode, w(word, nth)} (t = seconds since the
   scene group started; w() = when the voice says that word). */
{
const { W, H, clamp, lerp, E, seg, rnd, keys, shade, rr, lg, rg, cam, P, planeXY, planeXZ, planeYZ, poly, box, softShadow, label, stamp, ring, sky, vignette } = window.CU;
const CORAL = '#EF6F5E', INK = '#151A2B', MINT = '#2FB59A', YEL = '#FFD233', CREAM = '#F4EEE6', RED = '#E0393E';

/* ---------- the car (2.5D, heading +x; door on the near/south side at the rear) ---------- */
const CAR = { L: 440, W: 196 };
function car3(c, m, o) {
  const { x, y } = o, L = CAR.L, Wd = CAR.W, hw = Wd / 2, col = o.color || CORAL, retro = !!o.retro;
  const zb = 18, zm = retro ? 72 : 66, zr = retro ? 132 : 124, rw = 36, wx = L * 0.31, R = retro ? 16 : 44;
  softShadow(c, m, x + 6, y + 8, L + 30, Wd + 40, 16, 0.34, 60);
  c.save();
  // far wheels
  planeXZ(c, m, y - hw + 2); c.fillStyle = '#12151E'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * wx, rw, rw, 0, Math.PI * 2); c.fill(); }
  // body: east face (front), south face (near side), top
  planeYZ(c, m, x + L / 2); rr(c, y - hw, zb, Wd, zm - zb, R * 0.5); c.fillStyle = lg(c, 0, zm, 0, zb, [shade(col, -0.12), shade(col, -0.32)]); c.fill();
  c.fillStyle = '#F4F7FB'; for (const s of [-1, 1]) { rr(c, y + s * (hw - 34) - 18, zm - 26, 36, 14, 6); c.fill(); }
  c.fillStyle = '#2A2F3D'; rr(c, y - 40, zb + 6, 80, 16, 6); c.fill();
  planeXZ(c, m, y + hw); rr(c, x - L / 2, zb, L, zm - zb, R * 0.5); c.fillStyle = lg(c, 0, zm, 0, zb, [shade(col, 0.05), shade(col, -0.2)]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - L * 0.06, zb + 6); c.lineTo(x - L * 0.06, zm - 4); c.moveTo(x + L * 0.2, zb + 6); c.lineTo(x + L * 0.2, zm - 4); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, x - L / 2 + 20, zm - 14, L - 40, 5, 3); c.fill();
  c.fillStyle = '#C4262E'; rr(c, x - L / 2 + 4, zm - 24, 24, 12, 4); c.fill();
  c.fillStyle = '#FFF6D8'; rr(c, x + L / 2 - 26, zm - 24, 22, 12, 4); c.fill();
  // wheel arches + near wheels (spinning rims)
  c.fillStyle = '#1B1F2A'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * wx, rw, rw + 7, 0, Math.PI); c.fill(); }
  planeXZ(c, m, y + hw + 3);
  for (const s of [-1, 1]) {
    const cx = x + s * wx; c.fillStyle = '#12151E'; c.beginPath(); c.arc(cx, rw, rw, 0, Math.PI * 2); c.fill();
    c.fillStyle = lg(c, cx - 20, rw + 20, cx + 20, rw - 20, ['#E7EBF2', '#8D96A8']); c.beginPath(); c.arc(cx, rw, rw * 0.58, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#6B7486'; c.lineWidth = 4; const a0 = -x / rw;
    for (let k = 0; k < 5; k++) { const a = a0 + k * Math.PI * 2 / 5; c.beginPath(); c.moveTo(cx, rw); c.lineTo(cx + Math.cos(a) * rw * 0.5, rw + Math.sin(a) * rw * 0.5); c.stroke(); }
  }
  planeXY(c, m, zm); rr(c, x - L / 2, y - hw, L, Wd, R); c.fillStyle = lg(c, x - L / 2, 0, x + L / 2, 0, [shade(col, 0.1), shade(col, 0.26), shade(col, 0.12)]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + L * 0.32, y - hw * 0.55); c.lineTo(x + L * 0.47, y - hw * 0.45); c.moveTo(x + L * 0.32, y + hw * 0.55); c.lineTo(x + L * 0.47, y + hw * 0.45); c.stroke();
  c.restore();
  // cabin: rear slope, near side with windows, windscreen, roof
  const yi = hw - 16, cr = x - L * (retro ? 0.33 : 0.36), cr2 = x - L * (retro ? 0.3 : 0.25), cf2 = x + L * (retro ? 0.1 : 0.12), cf = x + L * (retro ? 0.22 : 0.3);
  const glass = '#2C3A52';
  poly(c, m, [[cr, y - yi, zm], [cr, y + yi, zm], [cr2, y + yi, zr], [cr2, y - yi, zr]], glass);
  c.save(); planeXZ(c, m, y + yi);
  c.beginPath(); c.moveTo(cr, zm); c.lineTo(cr2, zr); c.lineTo(cf2, zr); c.lineTo(cf, zm); c.closePath(); c.fillStyle = shade(col, -0.04); c.fill();
  c.beginPath(); c.moveTo(cr + 18, zm + 6); c.lineTo(cr2 + 12, zr - 9); c.lineTo(cf2 - 4, zr - 9); c.lineTo(cf - 20, zm + 6); c.closePath();
  c.fillStyle = lg(c, 0, zr, 0, zm, ['#5D7393', '#26324A']); c.fill();
  c.fillStyle = shade(col, -0.04); c.fillRect(x - L * 0.05, zm, 12, zr - zm);
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x - L * 0.2, zm + 8); c.lineTo(x - L * 0.12, zr - 10); c.lineTo(x - L * 0.08, zr - 10); c.lineTo(x - L * 0.16, zm + 8); c.closePath(); c.fill();
  c.restore();
  poly(c, m, [[cf2, y - yi, zr], [cf2, y + yi, zr], [cf, y + yi, zm], [cf, y - yi, zm]], null);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const a = P(m, cf2, y - yi, zr), b = P(m, cf2, y + yi, zr), d = P(m, cf, y + yi, zm), e = P(m, cf, y - yi, zm);
  c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.fillStyle = lg(c, a[0], a[1], d[0], d[1], ['#9FC4E4', '#3D5677']); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)); c.lineTo(lerp(e[0], d[0], 0.15), lerp(e[1], d[1], 0.15)); c.stroke();
  c.restore();
  c.save(); planeXY(c, m, zr); rr(c, cr2, y - yi, cf2 - cr2, 2 * yi, retro ? 6 : 18); c.fillStyle = lg(c, cr2, 0, cf2, 0, [shade(col, 0.18), shade(col, 0.34), shade(col, 0.2)]); c.fill(); c.restore();
  // mirrors
  poly(c, m, [[x + L * 0.16, y + hw, zm + 4], [x + L * 0.2, y + hw, zm + 4], [x + L * 0.2, y + hw + 20, zm + 20], [x + L * 0.16, y + hw + 20, zm + 20]], shade(col, -0.1));
  // fuel door (near side, rear quarter) — opens on a hinge at its front edge
  const dx0 = x - L * 0.42, dx1 = x - L * 0.33, dz0 = 36, dz1 = 58, open = o.doorOpen || 0;
  c.save(); planeXZ(c, m, y + hw + 1);
  if (open > 0) { rr(c, dx0, dz0, dx1 - dx0, dz1 - dz0, 6); c.fillStyle = '#1A1E28'; c.fill(); c.fillStyle = '#3A404E'; c.beginPath(); c.arc((dx0 + dx1) / 2, (dz0 + dz1) / 2, 7, 0, Math.PI * 2); c.fill(); }
  else { rr(c, dx0, dz0, dx1 - dx0, dz1 - dz0, 6); c.fillStyle = shade(col, -0.02); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; c.stroke(); }
  c.restore();
  if (open > 0) { const an = open * 1.9, w = dx1 - dx0; poly(c, m, [[dx1, y + hw + 1, dz0], [dx1, y + hw + 1, dz1], [dx1 - w * Math.cos(an), y + hw + 1 + w * Math.sin(an), dz1], [dx1 - w * Math.cos(an), y + hw + 1 + w * Math.sin(an), dz0]], shade(col, 0.05), 'rgba(0,0,0,.3)'); }
  return { door: P(m, (dx0 + dx1) / 2, y + hw, (dz0 + dz1) / 2) };
}

/* ---------- gas station world ---------- */
const PUMP = { x0: -175, x1: -65, y0: -285, y1: -215 };
function cloud(c, x, y, s) { c.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy, r] of [[0, 0, 60], [55, 10, 48], [-55, 12, 44], [20, -30, 46]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); } }
function station(c, m, T, o = {}) {
  sky(c, o.retro ? '#B9C4CF' : '#AFDDF0', '#EFE7DC');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (!o.retro) for (let i = 0; i < 4; i++) cloud(c, ((rnd(i) * 1400 + T * (14 + i * 5)) % 1500) - 200, 120 + i * 70, 0.7 + rnd(i + 3) * 0.5); c.restore();
  // ground
  c.save(); planeXY(c, m, 0); c.fillStyle = lg(c, 0, -900, 0, 900, [o.retro ? '#B8B4AE' : '#D7DCE3', o.retro ? '#9E9A94' : '#C3CAD4']); c.fillRect(-3000, -900, 6000, 3000);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-3000, 250, 6000, 10); c.fillRect(-3000, -420, 6000, 8);
  for (let k = -12; k < 12; k++) c.fillRect(k * 220, 330, 120, 8);
  c.restore();
  // building at the back
  box(c, m, -1300, 900, -900, -700, 0, 280, o.retro ? '#D8CDBD' : '#F2E9DD', 14);
  c.save(); planeXZ(c, m, -700); for (let k = 0; k < 9; k++) { rr(c, -1200 + k * 230, 70, 150, 150, 10); c.fillStyle = lg(c, 0, 220, 0, 70, ['#9CC7E0', '#4E6F8F']); c.fill(); }
  c.fillStyle = MINT; rr(c, -1300, 230, 2200, 30, 6); c.fill(); c.restore();
  // canopy pillar + island + pump
  box(c, m, -380, 380, -320, -180, 0, 16, '#DCD5C9', 8);
  box(c, m, 260, 300, -270, -230, 16, 420, '#E7E2DA', 6);
  box(c, m, PUMP.x0, PUMP.x1, PUMP.y0, PUMP.y1, 16, 250, MINT, 12);
  box(c, m, PUMP.x0 - 8, PUMP.x1 + 8, PUMP.y0 - 8, PUMP.y1 + 8, 250, 266, '#E9F7F2', 6);
  c.save(); planeXZ(c, m, PUMP.y1 + 0.5); rr(c, PUMP.x0 + 14, 165, 82, 56, 8); c.fillStyle = '#10241E'; c.fill();
  c.fillStyle = `rgba(120,255,200,${0.55 + 0.35 * Math.sin(T * 5)})`; for (let k = 0; k < 3; k++) c.fillRect(PUMP.x0 + 24 + k * 22, 185, 14, 8);
  rr(c, PUMP.x0 + 30, 60, 50, 70, 8); c.fillStyle = shade(MINT, -0.25); c.fill(); c.restore();
}
// fuel hose from the pump to a 3D point, sagging
function hose(c, m, S, Eend, sag = 120) {
  const C = [(S[0] + Eend[0]) / 2, (S[1] + Eend[1]) / 2, Math.max(S[2], Eend[2]) + sag];
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([0, 1, 2].map(k => (1 - u) * (1 - u) * S[k] + 2 * u * (1 - u) * C[k] + u * u * Eend[k])); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => { const [X, Y] = P(m, ...p); i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
  c.strokeStyle = '#141820'; c.lineWidth = 16 * m.s; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 4 * m.s; c.stroke();
  const [X, Y] = P(m, ...Eend); c.fillStyle = '#20252F'; rr(c, X - 22 * m.s, Y - 14 * m.s, 44 * m.s, 28 * m.s, 8); c.fill(); c.fillStyle = MINT; rr(c, X - 22 * m.s, Y - 14 * m.s, 16 * m.s, 28 * m.s, 6); c.fill();
  c.restore(); return [X, Y];
}
// rain + a person with an umbrella (1986)
function rain(c, T, a = 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = `rgba(220,232,245,${0.55 * a})`; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 140; i++) { const x = (rnd(i) * 1300 + T * 260) % 1300 - 110, y = (rnd(i + 9) * 2100 + T * 1900 * (0.8 + rnd(i + 4) * 0.4)) % 2100 - 100; c.moveTo(x, y); c.lineTo(x - 14, y + 46); } c.stroke(); c.restore(); }
function person(c, m, x, y, T, walking, s0 = 1) {
  softShadow(c, m, x, y, 70, 50, 8, 0.3, 25);
  const [X, Y] = P(m, x, y, 0), s = m.s * s0, bob = walking ? Math.abs(Math.sin(T * 9)) * 6 * s : 0, sw = walking ? Math.sin(T * 9) * 10 * s : 0;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(X, Y - bob);
  c.strokeStyle = '#2A2F3D'; c.lineWidth = 14 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8 * s, -70 * s); c.lineTo(-8 * s + sw, 0); c.moveTo(8 * s, -70 * s); c.lineTo(8 * s - sw, 0); c.stroke();
  c.fillStyle = lg(c, -30 * s, 0, 30 * s, 0, ['#3D4A66', '#5B6B8C']); rr(c, -30 * s, -165 * s, 60 * s, 105 * s, 24 * s); c.fill();
  c.fillStyle = '#E8B48F'; c.beginPath(); c.arc(0, -190 * s, 24 * s, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2A2F3D'; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(16 * s, -130 * s); c.lineTo(16 * s, -250 * s); c.stroke();
  c.fillStyle = lg(c, -90 * s, 0, 90 * s, 0, ['#C8343B', '#F05A5F', '#C8343B']); c.beginPath(); c.moveTo(-90 * s + 16 * s, -235 * s); c.quadraticCurveTo(16 * s, -330 * s, 106 * s, -235 * s); c.closePath(); c.fill();
  c.restore();
}

/* ---------- dashboard pictogram: fuel pump + side arrow ---------- */
function fuelIcon(c, x, y, s, o = {}) {
  const col = o.col || '#F4F7FB';
  c.save(); c.translate(x, y);
  if (o.hoseGlow) { c.save(); c.shadowColor = YEL; c.shadowBlur = 40 * o.hoseGlow; c.strokeStyle = YEL; c.globalAlpha = o.hoseGlow; c.lineWidth = 0.16 * s; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0.22 * s, -0.22 * s); c.lineTo(0.42 * s, -0.22 * s); c.lineTo(0.42 * s, 0.3 * s); c.quadraticCurveTo(0.42 * s, 0.42 * s, 0.52 * s, 0.42 * s); c.quadraticCurveTo(0.62 * s, 0.42 * s, 0.62 * s, 0.3 * s); c.lineTo(0.62 * s, -0.36 * s); c.stroke(); c.restore(); }
  c.fillStyle = col; rr(c, -0.42 * s, -0.62 * s, 0.64 * s, 1.2 * s, 0.1 * s); c.fill();
  c.fillStyle = o.bg || '#0F1422'; rr(c, -0.3 * s, -0.5 * s, 0.4 * s, 0.34 * s, 0.05 * s); c.fill();
  c.fillStyle = col; rr(c, -0.54 * s, 0.56 * s, 0.88 * s, 0.14 * s, 0.05 * s); c.fill();
  c.strokeStyle = col; c.lineWidth = 0.08 * s; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0.22 * s, -0.22 * s); c.lineTo(0.42 * s, -0.22 * s); c.lineTo(0.42 * s, 0.3 * s); c.quadraticCurveTo(0.42 * s, 0.42 * s, 0.52 * s, 0.42 * s); c.quadraticCurveTo(0.62 * s, 0.42 * s, 0.62 * s, 0.3 * s); c.lineTo(0.62 * s, -0.36 * s); c.lineTo(0.5 * s, -0.5 * s); c.stroke();
  if (o.arrow) {
    const dir = o.arrow === 'right' ? 1 : -1, ax = dir * (o.arrow === 'right' ? 1.02 : 0.78) * s, g = o.arrowGlow || 0, sc = 1 + 0.25 * g;
    c.save(); c.translate(ax, 0); c.scale(sc, sc);
    if (g) { c.shadowColor = YEL; c.shadowBlur = 50 * g; }
    c.fillStyle = g > 0.05 ? YEL : col; c.beginPath(); c.moveTo(dir * 0.2 * s, 0); c.lineTo(-dir * 0.12 * s, -0.22 * s); c.lineTo(-dir * 0.12 * s, 0.22 * s); c.closePath(); c.fill();
    c.restore();
  }
  if (o.cross) { c.strokeStyle = RED; c.lineWidth = 0.1 * s * o.cross; c.lineCap = 'round'; c.globalAlpha = o.cross; c.beginPath(); c.moveTo(0.3 * s, -0.5 * s); c.lineTo(0.75 * s, 0.55 * s); c.moveTo(0.75 * s, -0.5 * s); c.lineTo(0.3 * s, 0.55 * s); c.stroke(); }
  c.restore();
}
// fuel gauge dial (centre x,y, radius r); returns the arrow's position
function fuelGauge(c, x, y, r, T, o = {}) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.fillStyle = rg(c, x, y - r * 0.3, r * 0.1, r * 1.1, ['#2A3350', '#0C101C']); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r - 6, 0, Math.PI * 2); c.stroke();
  const a0 = Math.PI * 0.82, a1 = Math.PI * 2.18;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = r * 0.035; for (let k = 0; k <= 8; k++) { const a = lerp(a0, a1, k / 8), l = k % 4 === 0 ? 0.2 : 0.11; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); c.lineTo(x + Math.cos(a) * r * (0.82 - l), y + Math.sin(a) * r * (0.82 - l)); c.stroke(); }
  c.strokeStyle = RED; c.lineWidth = r * 0.06; c.beginPath(); c.arc(x, y, r * 0.86, a0, lerp(a0, a1, 0.14)); c.stroke();
  const lvl = (o.level ?? 0.2) + Math.sin(T * 2.3) * 0.006, an = lerp(a0, a1, lvl);
  c.save(); c.translate(x, y); c.rotate(an); c.shadowColor = '#FF8A3D'; c.shadowBlur = 18; c.fillStyle = '#FF7A2E'; c.beginPath(); c.moveTo(-r * 0.12, -r * 0.035); c.lineTo(r * 0.78, 0); c.lineTo(-r * 0.12, r * 0.035); c.closePath(); c.fill(); c.restore();
  c.fillStyle = '#1D2335'; c.beginPath(); c.arc(x, y, r * 0.1, 0, Math.PI * 2); c.fill();
  fuelIcon(c, x + r * 0.06, y + r * 0.46, r * 0.2, { arrow: 'left', arrowGlow: o.arrowGlow || 0, bg: '#141A2C' });
  c.restore();
  return [x + r * 0.06 - 0.78 * r * 0.2, y + r * 0.46];
}
// interior: windscreen view + dashboard + cluster + steering wheel (dash coordinates = screen at zoom 1)
function dashboard(c, T, o = {}) {
  c.fillStyle = lg(c, 0, 0, 0, 900, ['#9FD3EA', '#E7E0D4']); c.fillRect(-200, -200, W + 400, 1200);
  c.save(); c.filter = 'blur(5px)'; c.fillStyle = '#F2E9DD'; c.fillRect(-200, 420, W + 400, 260); c.fillStyle = MINT; c.fillRect(-200, 640, W + 400, 22);
  c.fillStyle = MINT; rr(c, 700, 360, 120, 420, 14); c.fill(); c.fillStyle = '#E9F7F2'; rr(c, 690, 350, 140, 24, 8); c.fill(); c.fillStyle = '#C9CED6'; c.fillRect(-200, 760, W + 400, 200); c.restore();
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(80, 0); c.lineTo(300, 0); c.lineTo(60, 800); c.lineTo(-100, 800); c.closePath(); c.fill();
  // A-pillars + dash
  c.fillStyle = '#1A1F2E'; c.beginPath(); c.moveTo(-200, -200); c.lineTo(60, -200); c.lineTo(-120, 900); c.lineTo(-200, 900); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W + 200, -200); c.lineTo(W - 60, -200); c.lineTo(W + 120, 900); c.lineTo(W + 200, 900); c.closePath(); c.fill();
  c.fillStyle = lg(c, 0, 820, 0, 2000, ['#2A3045', '#141826', '#0C0F18']); c.beginPath(); c.moveTo(-200, 900); c.quadraticCurveTo(540, 800, W + 200, 900); c.lineTo(W + 200, 2200); c.lineTo(-200, 2200); c.closePath(); c.fill();
  // cluster hood + cluster
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = lg(c, 0, 930, 0, 1460, ['#262C40', '#121624']); rr(c, 110, 940, 860, 520, 120); c.fill(); c.restore();
  c.fillStyle = '#05070D'; rr(c, 150, 1000, 780, 430, 90); c.fill();
  // speedometer (left)
  c.save(); c.fillStyle = rg(c, 370, 1150, 20, 200, ['#232B45', '#0B0F1A']); c.beginPath(); c.arc(370, 1215, 175, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; for (let k = 0; k <= 12; k++) { const a = lerp(Math.PI * 0.8, Math.PI * 2.2, k / 12); c.lineWidth = k % 2 ? 3 : 6; c.beginPath(); c.moveTo(370 + Math.cos(a) * 150, 1215 + Math.sin(a) * 150); c.lineTo(370 + Math.cos(a) * (k % 2 ? 136 : 124), 1215 + Math.sin(a) * (k % 2 ? 136 : 124)); c.stroke(); }
  c.translate(370, 1215); c.rotate(Math.PI * 0.8 + 0.05 + Math.sin(T * 1.3) * 0.01); c.fillStyle = '#FF7A2E'; c.shadowColor = '#FF8A3D'; c.shadowBlur = 14; c.beginPath(); c.moveTo(-14, -5); c.lineTo(130, 0); c.lineTo(-14, 5); c.closePath(); c.fill(); c.restore();
  const arrowAt = fuelGauge(c, 735, 1230, 160, T, { level: 0.16, arrowGlow: o.arrowGlow || 0 });
  // steering wheel
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30;
  c.strokeStyle = lg(c, 0, 1300, 0, 2100, ['#2C3246', '#10131D']); c.lineWidth = 64; c.beginPath(); c.arc(330, 1820, 400, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.fillStyle = '#1B2030'; rr(c, 230, 1640, 200, 200, 50); c.fill(); c.restore();
  return arrowAt;
}

/* ---------- rear view of the car (split screen) ---------- */
function rearCar(c, x, y, s, o = {}) {
  const col = o.color || CORAL, side = o.door === 'right' ? 1 : -1, open = o.open || 0;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(25,30,55,.28)'; c.filter = 'blur(10px)'; c.beginPath(); c.ellipse(0, 0.66 * s, 1.08 * s, 0.14 * s, 0, 0, Math.PI * 2); c.fill(); c.filter = 'none';
  c.fillStyle = '#12151E'; for (const k of [-1, 1]) { rr(c, k * 0.86 * s - 0.17 * s, 0.32 * s, 0.34 * s, 0.38 * s, 0.07 * s); c.fill(); }
  c.fillStyle = lg(c, 0, -0.9 * s, 0, -0.18 * s, [shade(col, 0.12), shade(col, -0.06)]);
  c.beginPath(); c.moveTo(-0.8 * s, -0.16 * s); c.quadraticCurveTo(-0.74 * s, -0.86 * s, -0.5 * s, -0.88 * s); c.lineTo(0.5 * s, -0.88 * s); c.quadraticCurveTo(0.74 * s, -0.86 * s, 0.8 * s, -0.16 * s); c.closePath(); c.fill();
  c.fillStyle = lg(c, 0, -0.78 * s, 0, -0.28 * s, ['#7E98B8', '#2A3854']); c.beginPath(); c.moveTo(-0.62 * s, -0.26 * s); c.quadraticCurveTo(-0.58 * s, -0.74 * s, -0.42 * s, -0.76 * s); c.lineTo(0.42 * s, -0.76 * s); c.quadraticCurveTo(0.58 * s, -0.74 * s, 0.62 * s, -0.26 * s); c.closePath(); c.fill();
  c.fillStyle = lg(c, -s, 0, s, 0, [shade(col, -0.25), col, shade(col, 0.16), col, shade(col, -0.25)]); rr(c, -1.0 * s, -0.24 * s, 2.0 * s, 0.66 * s, 0.2 * s); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, -0.9 * s, -0.2 * s, 1.8 * s, 0.04 * s, 0.02 * s); c.fill();
  for (const k of [-1, 1]) { c.fillStyle = '#C4262E'; rr(c, k > 0 ? 0.5 * s : -0.94 * s, -0.12 * s, 0.44 * s, 0.13 * s, 0.05 * s); c.fill(); }
  c.fillStyle = shade(col, -0.3); rr(c, -0.98 * s, 0.26 * s, 1.96 * s, 0.16 * s, 0.06 * s); c.fill();
  c.fillStyle = '#F4F6FA'; rr(c, -0.26 * s, 0.06 * s, 0.52 * s, 0.16 * s, 0.03 * s); c.fill(); c.fillStyle = '#2F5DD6'; rr(c, -0.26 * s, 0.06 * s, 0.07 * s, 0.16 * s, 0.03 * s); c.fill();
  c.fillStyle = INK; c.font = `700 ${0.11 * s}px Grotesk`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MRCH', 0.04 * s, 0.145 * s);
  // fuel door on the flank (protrudes when open)
  const dx = side * 0.86 * s, dy = -0.2 * s;
  if (o.glow) { c.save(); c.shadowColor = YEL; c.shadowBlur = 40 * o.glow; c.strokeStyle = YEL; c.globalAlpha = o.glow; c.lineWidth = 0.035 * s; c.beginPath(); c.arc(dx, dy + 0.06 * s, 0.2 * s, 0, Math.PI * 2); c.stroke(); c.restore(); }
  c.fillStyle = '#1A1E28'; rr(c, dx - 0.07 * s, dy - 0.03 * s, 0.14 * s, 0.18 * s, 0.03 * s); c.fill();
  c.fillStyle = shade(col, 0.08); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  const fw = 0.14 * s * (1 - open * 0.5), fx = dx - 0.07 * s + side * open * 0.2 * s; rr(c, side > 0 ? fx : fx + 0.14 * s - fw, dy - 0.03 * s, fw, 0.18 * s, 0.03 * s); c.fill(); c.stroke();
  c.restore();
}
function iconChip(c, x, y, s, arrow, glow) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = lg(c, 0, y - s, 0, y + s, ['#262E47', '#0E1220']); rr(c, x - s * 1.25, y - s * 0.95, s * 2.5, s * 1.9, s * 0.35); c.fill(); c.restore();
  fuelIcon(c, x + (arrow === 'right' ? -0.25 : 0.2) * s, y, s * 0.62, { arrow, arrowGlow: glow, bg: '#171E32' });
}

/* ================= scenes ================= */
const SC = window.SCENES;

// 1 + 10 (+7 in 1986 mode): the gas station
SC.station = (c, p) => {
  const { t, d, T, mode } = p, retro = mode === 'retro';
  let carX, cm;
  if (mode === 'loop') {   // ends exactly where the hook starts (seamless loop)
    carX = -400 - 1000 * (d - t);
    const [s, cx] = keys(t, [[0, 1.2, -20], [d, 1.12, -40]]); cm = cam(cx, -60, s, { oy: 1180 });
  } else if (retro) {
    carX = 0; const [s, cx] = keys(t, [[0, 0.98, 0], [d, 1.1, -30]], E.sine); cm = cam(cx, -40, s, { oy: 1200 });
  } else {
    carX = -400 + 400 * E.out(seg(t, 0, 1.0));
    const [s, cx] = keys(t, [[0, 1.3, -40], [0.9, 1.12, -40], [d, 1.26, -70]], E.out); cm = cam(cx, -60, s, { oy: 1180 });
  }
  c.save(); if (retro) c.filter = 'sepia(.45) saturate(.75) brightness(.92)';
  station(c, cm, T, { retro });
  const car = car3(c, cm, { x: carX, y: 0, retro, color: retro ? '#6F87A9' : CORAL, doorOpen: 0 });
  // the hose tries to reach the door on the other side… and doesn't
  if (mode !== 'loop' && !retro) {
    const ta = p.w('quedarte'), reach = t < ta ? 0 : t < ta + 1.6 ? 0.66 * E.back(seg(t, ta, ta + 0.5)) + 0.03 * Math.sin((t - ta) * 18) * Math.exp(-(t - ta) * 3) : 0.66 * (1 - E.io(seg(t, ta + 1.6, ta + 2.1)));
    const S = [PUMP.x1, -235, 150], D = [-170, 130, 46], Eend = [lerp(S[0], D[0], reach), lerp(S[1], D[1], reach), lerp(S[2], 210, Math.sin(Math.PI * reach * 0.75))];
    const tip = hose(c, cm, S, Eend, 90);
    ring(c, car.door[0], car.door[1], 46 * cm.s, t, ta + 0.2, d, YEL);
    label(c, '¡NO LLEGA!', tip[0] - 40, tip[1] - 90, t, ta + 0.55, ta + 1.9, { bg: RED, size: 46, rot: -0.06 });
    label(c, 'DEPÓSITO', car.door[0] - 10, car.door[1] + 92, t, ta + 0.35, d, { bg: INK, size: 34 });
  } else if (mode === 'loop') hose(c, cm, [PUMP.x1, -235, 150], [PUMP.x1 + 6, -232, 60], 20);
  if (retro) {
    hose(c, cm, [PUMP.x1, -235, 150], [PUMP.x1 + 6, -232, 60], 20);
    const tw = seg(t, 0.4, d - 0.6), path = [[40, -170], [300, -60], [260, 190], [-290, 200]];
    const k = tw * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)), f = E.sine(k - i);
    person(c, cm, lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f), T, tw > 0 && tw < 1, 1.1);
  }
  c.restore();
  if (retro) {
    rain(c, T);
    const te = p.w('equivocado');
    ring(c, car.door[0], car.door[1], 46 * cm.s, t, te, d, YEL);
    label(c, 'LADO EQUIVOCADO', car.door[0] + 60, car.door[1] + 100, t, te + 0.1, d, { bg: RED, size: 34 });
    label(c, '1986', 185, 800, t, 0.15, d, { bg: YEL, fg: INK, size: 64, rot: -0.05 });
    label(c, 'JIM MOYLAN · FORD', 255, 905, t, p.w('jim'), d, { bg: INK, size: 32 });
  }
  // hook: the «¿sabías que…?» badge is already on screen in frame 1 (TikTok decides in ~1 s)
  if (!retro && mode !== 'loop') {
    label(c, '¡OYE, OYE, OYE!', 540, 770, t, -1, p.w('sabias') - 0.1, { bg: RED, size: 76, rot: -0.04 + 0.03 * Math.sin(t * 30) * Math.exp(-t * 3) });
    label(c, '¿SABÍAS QUE…?', 540, 770, t, p.w('sabias') - 0.05, p.w('quedarte') - 0.1, { bg: YEL, fg: INK, size: 78, rot: -0.04 });
  }
  vignette(c, 0.22);
};

// 2–3 and 9: the dashboard and the fuel gauge
SC.dash = (c, p) => {
  const { t, d, T, mode } = p;
  // camera in dash coordinates: [scale, focusX, focusY] mapped to screen (540, 1000)
  let ks;
  if (mode === 'today') ks = [[0, 2.5, 735, 1230], [p.w('idea') - 0.2, 2.5, 735, 1230], [p.w('salpicadero'), 1.05, 560, 1150], [d, 1.0, 540, 1120]];
  else { const tm = p.w('mira'); ks = [[0, 1.0, 540, 1120], [tm - 0.1, 1.08, 560, 1140], [tm + 0.7, 2.6, 735, 1235], [d, 2.75, 725, 1240]]; }
  const [s, fx, fy] = keys(t, ks), toS = (x, y) => [540 + (x - fx) * s, 1000 + (y - fy) * s];
  const tf = mode === 'today' ? p.w('salpicadero') : p.w('flechita');
  const glow = t < tf ? 0 : 0.6 + 0.4 * Math.sin((t - tf) * 6);
  c.save(); c.setTransform(s, 0, 0, s, 540 - fx * s, 1000 - fy * s);
  const arrowAt = dashboard(c, T, { arrowGlow: glow });
  c.restore();
  const A = toS(...arrowAt);
  if (mode === 'today') {
    const t0 = 0.2, t1 = Math.max(0.9, p.w('2025') - 0.05), yr = Math.round(lerp(1986, 2025, E.io(seg(t, t0, t1))));
    label(c, String(yr), 540, 820, t, 0.1, d, { bg: YEL, fg: INK, size: 92 });
    ring(c, A[0], A[1], 40 * s, t, tf, d, YEL);
  } else {
    ring(c, A[0], A[1], 34 * s, t, tf, d, YEL);
    label(c, '◀ DEPÓSITO', A[0] + 30, A[1] - 130, t, tf + 0.15, d, { bg: YEL, fg: INK, size: 42 });
    label(c, '¡AQUÍ!', 540, 820, t, p.w('fijado') - 0.05, p.w('mira') + 0.3, { bg: RED, size: 54, rot: -0.05 });
    // a mini car appears below: the arrow points at its side
    const ta = p.w('apunta');
    if (t > ta) {
      const u = E.out(seg(t, ta, ta + 0.5)), cx = 540, cy = 1390;
      c.save(); c.globalAlpha = u; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fillStyle = '#F4EEE6'; rr(c, cx - 300, cy - 150 + (1 - u) * 60, 600, 300, 36); c.fill(); c.restore();
      c.save(); c.globalAlpha = u; rearCar(c, cx, cy + 10 + (1 - u) * 60, 150, { door: 'left', glow: 0.6 + 0.4 * Math.sin(t * 6), open: E.out(seg(t, ta + 0.4, ta + 0.9)) }); c.restore();
      const door = [cx - 0.86 * 150, cy + 10 - 0.14 * 150], k = E.io(seg(t, ta + 0.2, ta + 0.8));
      c.save(); c.strokeStyle = YEL; c.lineWidth = 8; c.setLineDash([18, 14]); c.lineDashOffset = -t * 60; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(A[0], A[1] + 20); const mx = Math.min(A[0], door[0]) - 160, my = (A[1] + door[1]) / 2;
      for (let i = 1; i <= 30 * k; i++) { const u2 = i / 30, X = (1 - u2) * (1 - u2) * A[0] + 2 * u2 * (1 - u2) * mx + u2 * u2 * door[0], Y = (1 - u2) * (1 - u2) * (A[1] + 20) + 2 * u2 * (1 - u2) * my + u2 * u2 * door[1]; c.lineTo(X, Y); }
      c.stroke(); c.restore();
    }
  }
  vignette(c, 0.3);
};

// 4: two cars from behind — arrow left / arrow right
SC.split = (c, p) => {
  const { t, d, T } = p, tl = p.w('izquierda', 1), tr = p.w('derecha', 1), tf = p.w('facil');
  c.fillStyle = lg(c, 0, 0, 0, H, ['#AFDDF0', '#EFE7DC']); c.fillRect(0, 0, W, H);
  c.fillStyle = lg(c, 0, 1150, 0, H, ['#D7DCE3', '#C3CAD4']); c.fillRect(0, 1180, W, H);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(538, 1180, 4, H);
  const z = keys(t, [[0, 1.0], [d, 1.06]], E.sine)[0];
  c.save(); c.translate(540, 1100); c.scale(z, z); c.translate(-540, -1100);
  const gl = t > tl ? 0.6 + 0.4 * Math.sin((t - tl) * 7) : 0, gr = t > tr ? 0.6 + 0.4 * Math.sin((t - tr) * 7) : 0;
  const bounce = (t0) => t > t0 ? -18 * Math.exp(-(t - t0) * 6) * Math.abs(Math.sin((t - t0) * 14)) : 0;
  iconChip(c, 290, 840 + bounce(tl), 70, 'left', gl);
  iconChip(c, 720, 840 + bounce(tr), 70, 'right', gr);
  rearCar(c, 290, 1180, 140, { door: 'left', color: CORAL, glow: gl, open: E.out(seg(t, tl + 0.2, tl + 0.6)) });
  rearCar(c, 720, 1180, 140, { door: 'right', color: '#4C7BD9', glow: gr, open: E.out(seg(t, tr + 0.2, tr + 0.6)) });
  c.restore();
  label(c, 'IZQUIERDA', 290, 1430, t, tl + 0.1, d, { bg: INK, size: 38 });
  label(c, 'DERECHA', 720, 1430, t, tr + 0.1, d, { bg: INK, size: 38 });
  if (t > tf) { stamp(c, '✓', 540, 1000, t, tf, '#2E9E5B', 150, 0); }
  vignette(c, 0.18);
};

// 5: the pictogram — the hose is NOT the clue
SC.icon = (c, p) => {
  const { t, d, T } = p, th = p.w('manguera'), tm = p.w('mito'), tc = p.w('coincide');
  c.fillStyle = rg(c, 540, 1050, 100, 1200, ['#2B3555', '#0B0F1A']); c.fillRect(0, 0, W, H);
  const z = keys(t, [[0, 0.92], [th, 1.0], [d, 1.08]], E.sine)[0], s = 230 * z;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 60; c.fillStyle = lg(c, 0, 760, 0, 1400, ['#2A3350', '#11162A']); rr(c, 540 - 1.65 * s, 1060 - 1.15 * s, 3.3 * s, 2.3 * s, 0.4 * s); c.fill(); c.restore();
  const hg = t > th && t < tm + 0.2 ? 0.6 + 0.4 * Math.sin((t - th) * 7) : 0, ag = t > tc ? 0.6 + 0.4 * Math.sin((t - tc) * 7) : 0;
  fuelIcon(c, 560, 1060, s, { arrow: 'left', hoseGlow: hg, arrowGlow: ag, cross: E.out(seg(t, tm + 0.15, tm + 0.45)), bg: '#1A2140' });
  label(c, 'MANGUERA', 560 + 0.75 * s, 1060 + 1.0 * s, t, th + 0.1, tm + 0.3, { bg: YEL, fg: INK, size: 40 });
  stamp(c, 'MITO', 640, 760, t, tm, RED, 130, -0.12);
  label(c, '◀ LA BUENA ES ESTA', 540 - 0.45 * s, 1060 + 1.05 * s, t, tc + 0.1, d, { bg: YEL, fg: INK, size: 40 });
  vignette(c, 0.2);
};

// 6: x-ray from below — exhaust on one side, filler on the other
SC.xray = (c, p) => {
  const { t, d, T } = p, te = p.w('estandar'), tx = p.w('explicacion'), tE = p.w('escape');
  c.fillStyle = lg(c, 0, 0, 0, H, ['#0E2340', '#0A1830']); c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,180,255,.10)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 60) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += 60) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
  const z = keys(t, [[0, 0.9], [tx, 0.96], [d, 1.04]], E.sine)[0];
  c.save(); c.translate(540, 1110); c.scale(z, z); c.rotate(Math.sin(T * 0.4) * 0.01);
  const L = 920, Wd = 420, draw = E.io(seg(t, 0, 0.9));
  // car outline (front up), drawn in progressively
  c.save(); c.strokeStyle = 'rgba(200,225,255,.9)'; c.lineWidth = 6; c.setLineDash([2400 * draw, 4000]);
  rr(c, -Wd / 2, -L / 2, Wd, L, 150); c.stroke(); c.restore();
  c.fillStyle = 'rgba(160,200,255,.07)'; rr(c, -Wd / 2, -L / 2, Wd, L, 150); c.fill();
  c.strokeStyle = 'rgba(200,225,255,.35)'; c.lineWidth = 3; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { rr(c, x * Wd / 2 - 30, y * L * 0.31 - 70, 60, 140, 20); c.stroke(); }
  const ux = E.out(seg(t, tx, tx + 0.6));
  c.globalAlpha = ux;
  // engine (front)
  c.fillStyle = lg(c, -120, -380, 120, -220, ['#8C99B0', '#4D5870']); rr(c, -120, -390, 240, 170, 24); c.fill();
  // exhaust: engine → left side → muffler at the rear-left
  const hot = t > tE ? 0.6 + 0.4 * Math.sin((t - tE) * 8) : 0.25;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#FF6A2A'; c.shadowBlur = 40 * hot;
  c.strokeStyle = lg(c, 0, -300, 0, 420, ['#FFB15A', '#FF5A2A']); c.lineWidth = 28;
  c.beginPath(); c.moveTo(-60, -230); c.lineTo(-120, -120); c.lineTo(-130, 300); c.stroke();
  c.fillStyle = '#FF7A3A'; rr(c, -175, 300, 95, 140, 30); c.fill(); c.lineWidth = 22; c.beginPath(); c.moveTo(-130, 440); c.lineTo(-130, 470); c.stroke(); c.restore();
  if (t > tE) { c.strokeStyle = 'rgba(255,150,80,.55)'; c.lineWidth = 4; for (let k = 0; k < 6; k++) { const y0 = -100 + k * 90 + ((T * 70) % 90); c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(-210 - i * 6 + Math.sin(i + T * 6) * 8, y0 + i * 6); c.stroke(); } }
  // tank + filler neck to the right-hand side
  c.fillStyle = lg(c, -110, 120, 140, 260, ['#3FD3B0', '#1E8F78']); rr(c, -60, 100, 230, 170, 34); c.fill();
  c.strokeStyle = '#3FD3B0'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 140); c.quadraticCurveTo(200, 200, Wd / 2 - 14, 310); c.stroke();
  c.fillStyle = YEL; rr(c, Wd / 2 - 18, 285, 26, 52, 8); c.fill();
  for (let k = 0; k < 4; k++) { const u = ((T * 0.8 + k / 4) % 1); c.fillStyle = 'rgba(255,255,255,.8)'; const X = lerp(Wd / 2 - 14, 150, u), Y = lerp(310, 140, u) + Math.sin(u * Math.PI) * 30; c.beginPath(); c.arc(X, Y, 6, 0, Math.PI * 2); c.fill(); }
  c.globalAlpha = 1; c.restore();
  label(c, 'NO HAY LADO FIJO', 540, 760, t, te, tx + 0.2, { bg: YEL, fg: INK, size: 44 });
  label(c, 'ESCAPE (CALOR)', 300, 1230, t, tE + 0.05, d, { bg: '#FF6A2A', size: 36 });
  label(c, 'DEPÓSITO', 790, 1520, t, tE + 0.5, d, { bg: MINT, size: 36 });
  vignette(c, 0.25);
};

// 8: the sketch becomes the arrow
SC.sketch = (c, p) => {
  const { t, d, T } = p, tp = p.w('propuso'), td = p.w('dibujito'), tt = p.w('tapa'), tc = p.w('convertido');
  c.fillStyle = lg(c, 0, 0, 0, H, ['#E9DCC8', '#D9C8AE']); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(120,90,60,.08)'; for (let i = 0; i < 40; i++) c.fillRect(0, i * 48 + 10, W, 3);
  const m = E.io(seg(t, tc - 0.1, tc + 0.7));   // morph progress
  // paper
  c.save(); c.translate(540, 1080); c.rotate(-0.04 + Math.sin(T * 0.6) * 0.008); const ps = lerp(1, 0.25, m); c.scale(ps, ps); c.globalAlpha = 1 - m * 0.9;
  c.shadowColor = 'rgba(60,40,20,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#FFFDF7'; c.fillRect(-380, -300, 760, 600); c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(90,140,220,.25)'; c.lineWidth = 2; for (let y = -250; y < 300; y += 44) { c.beginPath(); c.moveTo(-380, y); c.lineTo(380, y); c.stroke(); }
  // pencil car (side view) drawn progressively
  const pts = [[-280, 90], [-280, 30], [-250, 10], [-170, 0], [-110, -80], [90, -80], [160, 0], [270, 20], [290, 60], [290, 90]];
  const k = E.io(seg(t, td, td + 1.2)) * (pts.length - 1);
  c.strokeStyle = '#3A3A44'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 1; i <= Math.floor(k); i++) c.lineTo(...pts[i]);
  if (k < pts.length - 1 && k > 0) { const i = Math.floor(k), f = k - i; c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)); }
  c.stroke();
  if (k > 4) { for (const x of [-170, 170]) { c.beginPath(); c.arc(x, 95, 45 * seg(t, td + 0.6, td + 1.0), 0, Math.PI * 2); c.stroke(); } c.beginPath(); c.moveTo(-280, 90); c.lineTo(-215, 90); c.moveTo(-125, 90); c.lineTo(125, 90); c.moveTo(215, 90); c.lineTo(290, 90); c.stroke(); }
  // the oversized fuel door, circled in red
  if (t > tt) { c.fillStyle = '#3A3A44'; c.fillRect(-235, 20, 60, 50); c.strokeStyle = RED; c.lineWidth = 8; const u = E.io(seg(t, tt + 0.1, tt + 0.6)); c.beginPath(); c.ellipse(-205, 45, 90, 70, -0.2, 0, Math.PI * 2 * u); c.stroke(); }
  c.restore();
  if (m < 0.5) stamp(c, 'PROPUESTA', 700, 690, t, tp, '#2F5DD6', 70, 0.1);
  // the arrow it became
  if (m > 0) {
    const s = 210, a = E.out(seg(t, tc + 0.2, tc + 0.8));
    c.save(); c.globalAlpha = m; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 50; c.fillStyle = lg(c, 0, 800, 0, 1300, ['#2A3350', '#11162A']); rr(c, 540 - 1.65 * s, 1080 - 1.15 * s, 3.3 * s, 2.3 * s, 0.4 * s); c.fill(); c.restore();
    c.save(); c.globalAlpha = m; fuelIcon(c, 560, 1080, s, { arrow: 'left', arrowGlow: a * (0.7 + 0.3 * Math.sin(t * 6)), bg: '#1A2140' }); c.restore();
  }
  vignette(c, 0.2);
};

window.PACK_READY = () => Promise.resolve();
// shared with other packs (spec.uses: ["flecha"])
window.FLECHA = { car3, CAR, cloud, person, rain, dashboard, fuelGauge, CORAL, INK, MINT, YEL, CREAM, RED };
}
