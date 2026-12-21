// Illustrated scenes shared by the "foto" (photoqa.html) and "pro" (qapro.html) carousel themes.
// Each scene is drawn on a 1080x1920 canvas.
(() => {
const SKY = (a, b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#sky)"/>`;
const cloud = (x, y, s) => `<g fill="#fff" opacity=".85" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="90" ry="40"/><ellipse cx="70" cy="-20" rx="70" ry="50"/><ellipse cx="140" cy="5" rx="80" ry="35"/></g>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="0" width="16" height="120" fill="#4a3424"/><circle cx="0" cy="-20" r="70" fill="#2f7d3b"/><circle cx="-45" cy="10" r="50" fill="#2a6f34"/><circle cx="45" cy="10" r="55" fill="#358a42"/></g>`;
const carRear = (x, y, s, col, roof) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="250" rx="300" ry="26" fill="#000" opacity=".35"/>
  <path d="M-250 120 Q-250 40 -200 30 L-170 -60 Q-160 -100 -110 -104 L110 -104 Q160 -100 170 -60 L200 30 Q250 40 250 120 L250 220 Q250 240 230 240 L-230 240 Q-250 240 -250 220 Z" fill="${col}"/>
  <path d="M-150 -70 Q-145 -90 -110 -92 L110 -92 Q145 -90 150 -70 L172 22 L-172 22 Z" fill="#1b2635"/>
  <path d="M-150 -70 L-60 -92 L-20 -92 L-170 15 Z" fill="#fff" opacity=".12"/>
  <rect x="-245" y="50" width="90" height="42" rx="10" fill="#d22"/><rect x="155" y="50" width="90" height="42" rx="10" fill="#d22"/>
  <rect x="-70" y="120" width="140" height="44" rx="6" fill="#f4f4f4" stroke="#1a3fa0" stroke-width="4"/><rect x="-70" y="120" width="22" height="44" fill="#1a3fa0"/>
  <rect x="-260" y="205" width="520" height="40" rx="12" fill="#222"/>
  <rect x="-200" y="240" width="70" height="40" rx="8" fill="#111"/><rect x="130" y="240" width="70" height="40" rx="8" fill="#111"/>
  ${roof ? `<rect x="-70" y="-170" width="140" height="70" rx="8" fill="#1d4ed8" stroke="#fff" stroke-width="5"/><text x="0" y="-115" text-anchor="middle" font-family="Inter" font-weight="800" font-size="58" fill="#fff">L</text>` : ''}
</g>`;
const road = (h = 1080) => `<path d="M0 ${h} L430 ${h - 260} L650 ${h - 260} L1080 ${h} L1080 1920 L0 1920 Z" fill="#3b3f46"/>
  <path d="M530 ${h - 250} L550 ${h - 250} L600 1920 L480 1920 Z" fill="#e9e3c8" opacity=".9" stroke-dasharray="80 70"/>
  <path d="M0 ${h + 40} L430 ${h - 255} L440 ${h - 255} L40 ${h + 60} Z" fill="#ddd" opacity=".7"/>`;
const building = (x, y, w, h, c, win) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>` +
  Array.from({ length: Math.floor((h - 40) / 90) }, (_, r) => Array.from({ length: Math.floor((w - 30) / 70) }, (_, k) => `<rect x="${x + 25 + k * 70}" y="${y + 30 + r * 90}" width="38" height="52" fill="${win}"/>`).join('')).join('');


// side-view driver (facing right) for the driving-position slides
const DRIVER = () => `<path d="M0 1920 L0 1240 L1080 1180 L1080 1920 Z" fill="#0b0f16"/>
  <path d="M760 560 L1120 520 L1120 820 L860 850 Q780 850 760 780 Z" fill="#1b2130"/>
  <g transform="translate(800 840) rotate(-22)"><ellipse rx="34" ry="150" fill="none" stroke="#111" stroke-width="30"/><rect x="0" y="-12" width="140" height="24" fill="#111"/></g>
  <path d="M250 1180 Q240 1100 300 1090 L640 1080 Q700 1085 700 1140 L690 1190 L260 1210 Z" fill="#2b2f36"/>
  <path d="M262 1150 L210 640 Q205 590 255 585 L330 580 Q370 580 375 625 L410 1120 Z" fill="#33373f"/>
  <rect x="220" y="480" width="150" height="150" rx="50" fill="#3b4048"/>
  <circle cx="380" cy="600" r="88" fill="#e9b48f"/><path d="M296 590 Q290 500 385 500 Q470 505 468 580 Q420 545 360 560 Q320 570 296 590 Z" fill="#3a2a1f"/>
  <path d="M330 700 Q420 690 440 760 L470 1090 L330 1100 Q300 900 330 700 Z" fill="#2563eb"/>
  <path d="M410 760 L560 940 L790 860" stroke="#2563eb" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="800" cy="858" r="32" fill="#e9b48f"/>
  <path d="M420 1080 L700 1050 L840 1300" stroke="#1f2937" stroke-width="80" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M800 1320 L900 1290" stroke="#111" stroke-width="40" stroke-linecap="round"/><rect x="880" y="1180" width="22" height="140" fill="#555" transform="rotate(20 890 1250)"/>`;
// windshield seen from inside: road ahead, dashboard and wheel
const WINDSHIELD = () => `<path d="M90 470 L990 470 L1070 1230 L10 1230 Z" fill="#9CC7EE"/>
  <path d="M10 1010 L1070 1010 L1070 1230 L10 1230 Z" fill="#6E9A55"/><path d="M500 1010 L580 1010 L900 1230 L180 1230 Z" fill="#4a4e57"/>
  <path d="M535 1030 L545 1030 L560 1230 L520 1230 Z" fill="#fff" opacity=".8"/>
  <path d="M0 0 L1080 0 L1080 470 L0 470 Z" fill="#0b0e13"/><path d="M0 470 L90 470 L10 1230 L0 1230 Z" fill="#0b0e13"/><path d="M1080 470 L990 470 L1070 1230 L1080 1230 Z" fill="#0b0e13"/>
  <path d="M0 1200 Q540 1150 1080 1200 L1080 1920 L0 1920 Z" fill="#15181d"/>
  <path d="M170 1920 Q200 1330 420 1300 Q540 1290 660 1300 Q880 1330 910 1920" stroke="#0a0c0f" stroke-width="70" fill="none"/>`;
const carFront = c => `<rect x="-250" y="-120" width="500" height="260" rx="60" fill="${c}"/><path d="M-170 -120 L-130 -250 L130 -250 L170 -120 Z" fill="${c}"/><path d="M-150 -125 L-115 -230 L115 -230 L150 -125 Z" fill="#1b2635"/>
  <ellipse cx="-170" cy="0" rx="50" ry="30" fill="#fff7d1"/><ellipse cx="170" cy="0" rx="50" ry="30" fill="#fff7d1"/><rect x="-80" y="60" width="160" height="40" rx="6" fill="#f4f4f4"/>`;
// dusk interurban road with a hard shoulder and guardrail on the right
const DUSK = () => SKY('#1e2a4a', '#f0a35d') + `<path d="M0 820 Q270 760 540 800 Q800 750 1080 800 L1080 900 L0 900 Z" fill="#2f3a4d"/>
  <rect y="880" width="1080" height="1040" fill="#3d5a35"/>
  <path d="M-200 1920 L480 880 L560 880 L980 1920 Z" fill="#3b3f46"/><path d="M560 880 L600 880 L1300 1920 L980 1920 Z" fill="#4a4e57"/>
  <path d="M515 900 L525 900 L470 1920 L400 1920 Z" fill="#e9e3c8" opacity=".85"/><path d="M558 880 L566 880 L1000 1920 L960 1920 Z" fill="#fff" opacity=".9"/>
  <path d="M610 878 L630 878 L1220 1700 L1180 1720 Z" fill="#b7bcc3"/><path d="M640 880 L660 880 L1300 1640 L1260 1660 Z" fill="#9aa0a8"/>`;
const BEACON = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-70" r="120" fill="#FFB300" opacity=".28"/><circle cx="0" cy="-70" r="70" fill="#FFC23A" opacity=".45"/>
  <rect x="-48" y="-30" width="96" height="40" rx="10" fill="#1b1e23"/><path d="M-40 -30 L-34 -100 Q0 -118 34 -100 L40 -30 Z" fill="#FFB000"/><path d="M-26 -40 L-22 -95 L-6 -100 L-10 -40 Z" fill="#fff" opacity=".55"/></g>`;
const HAZARDS = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-200" cy="71" r="70" fill="#FFB000" opacity=".55"/><circle cx="200" cy="71" r="70" fill="#FFB000" opacity=".55"/></g>`;
const PERSON = (x, y, s, top, vest) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="250" rx="80" ry="16" fill="#000" opacity=".35"/>
  <rect x="-40" y="90" width="34" height="160" rx="14" fill="#1f2937"/><rect x="6" y="90" width="34" height="160" rx="14" fill="#1f2937"/>
  <path d="M-62 -40 Q-60 -80 0 -82 Q60 -80 62 -40 L56 110 L-56 110 Z" fill="${vest ? '#2563eb' : top}"/>
  ${vest ? `<path d="M-60 -42 Q-58 -78 0 -80 Q58 -78 60 -42 L54 100 L-54 100 Z" fill="${top}"/><rect x="-56" y="10" width="112" height="14" fill="#cfd4da"/><rect x="-55" y="50" width="110" height="14" fill="#cfd4da"/>` : ''}
  <rect x="-86" y="-50" width="26" height="130" rx="12" fill="${vest ? top : top}"/><rect x="60" y="-50" width="26" height="130" rx="12" fill="${vest ? top : top}"/>
  <circle cx="0" cy="-130" r="46" fill="#e9b48f"/><path d="M-46 -138 Q-44 -186 2 -186 Q46 -184 46 -140 Q20 -160 -10 -156 Q-30 -150 -46 -138 Z" fill="#3a2a1f"/></g>`;

const FOTO_SCENES = {
  // Driving-school car on a Spanish street, blue "L" roof sign
  autoescuela: () => SKY('#3d8fe0', '#bfe0fb') + cloud(140, 260, 1.2) + cloud(720, 380, 1) +
    building(-20, 620, 300, 560, '#e8d7b9', '#7b98b6') + building(260, 700, 220, 480, '#c98c6b', '#6b88a6') + building(780, 600, 320, 580, '#f1e6cf', '#7b98b6') +
    tree(560, 900, 1.1) + road(1180) + carRear(540, 1350, 1.25, '#f4f6f8', true),
  // Tyre close-up with a pressure gauge
  rueda: () => SKY('#5b6b80', '#2a3340') + `<rect y="1250" width="1080" height="670" fill="#30343a"/>
    <path d="M-40 380 L1120 380 L1120 900 Q900 820 540 820 Q180 820 -40 900 Z" fill="#b51f2b"/><path d="M-40 380 L1120 380 L1120 440 L-40 440 Z" fill="#d23a45"/>
    <g transform="translate(540 1180)"><circle r="470" fill="#151515"/>
      ${Array.from({ length: 36 }, (_, i) => `<rect x="-22" y="-470" width="44" height="70" fill="#262626" transform="rotate(${i * 10})"/>`).join('')}
      <circle r="300" fill="#202020"/><circle r="270" fill="#bfc5cc"/><circle r="250" fill="#9aa2ab"/>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M-38 -60 L-70 -240 L70 -240 L38 -60 Z" fill="#c9cfd6" transform="rotate(${i * 72})"/>`).join('')}
      <circle r="70" fill="#7c858f"/><circle r="40" fill="#c9cfd6"/></g>
    <g transform="translate(790 900) rotate(28)"><rect x="-30" y="0" width="60" height="330" rx="20" fill="#222"/><circle cx="0" cy="-60" r="110" fill="#eee" stroke="#222" stroke-width="22"/>
      <path d="M0 -60 L60 -120" stroke="#E0394B" stroke-width="10" stroke-linecap="round"/><text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="800" font-size="34" fill="#222">bar</text></g>`,
  // Tread depth close-up
  dibujo: () => `<rect width="1080" height="1920" fill="#1a1a1a"/>
    ${Array.from({ length: 12 }, (_, r) => `<g transform="translate(0 ${r * 170 - 40})">
      <path d="M0 0 L240 0 L300 80 L240 160 L0 160 Z" fill="#2c2c2c"/><path d="M340 0 L740 0 L700 160 L380 160 Z" fill="#2c2c2c"/><path d="M840 0 L1080 0 L1080 160 L780 160 L840 80 Z" fill="#2c2c2c"/></g>`).join('')}
    <rect x="300" y="0" width="34" height="1920" fill="#0d0d0d"/><rect x="746" y="0" width="34" height="1920" fill="#0d0d0d"/>
    <g transform="translate(560 1000) rotate(-12)"><rect x="-60" y="-420" width="120" height="840" rx="16" fill="#d9b23a"/>
      ${Array.from({ length: 16 }, (_, i) => `<rect x="-60" y="${-400 + i * 50}" width="${i % 2 ? 30 : 55}" height="6" fill="#3a2f10"/>`).join('')}</g>`,
  // Driver's seat: headrest seen from the side
  asiento: () => SKY('#2f3d52', '#151c27') + `<g transform="translate(-40 330)"><path d="M0 1500 L1080 1300 L1080 1920 L0 1920 Z" fill="#0e131b"/>
    <path d="M560 700 Q640 690 660 760 L720 1400 Q725 1450 680 1460 L520 1460 Q480 1455 480 1410 L470 800 Q470 710 560 700 Z" fill="#2b2f36"/>
    <rect x="520" y="470" width="190" height="200" rx="60" fill="#33373f"/><rect x="560" y="660" width="16" height="60" fill="#9aa2ab"/><rect x="650" y="660" width="16" height="60" fill="#9aa2ab"/>
    <circle cx="440" cy="560" r="120" fill="#e9b48f"/><path d="M330 540 Q330 420 450 420 Q560 425 560 520 Q500 470 420 500 Q360 520 330 540 Z" fill="#3a2a1f"/>
    <path d="M380 680 Q440 720 440 800 L470 1150 L330 1150 Q300 900 330 760 Z" fill="#2563eb"/>
    <path d="M570 560 L720 560" stroke="#F28A30" stroke-width="8" stroke-dasharray="20 14"/><path d="M450 560 L520 560" stroke="#fff" stroke-width="8"/></g>`,
  // Open bonnet with the three reservoirs
  motor: () => `<rect width="1080" height="1920" fill="#262b33"/>
    <path d="M-40 260 L1120 260 L1000 0 L80 0 Z" fill="#c1121f"/><path d="M60 300 L1020 300 L1080 1700 L0 1700 Z" fill="#14171c"/>
    <rect x="170" y="620" width="740" height="440" rx="40" fill="#3a3f47"/><rect x="230" y="680" width="620" height="90" rx="20" fill="#4a505a"/>
    <g transform="translate(420 940)"><circle r="78" fill="#f2c200"/><circle r="50" fill="#d9ad00"/><text y="16" text-anchor="middle" font-family="Inter" font-weight="800" font-size="44" fill="#222">🛢</text></g>
    <g transform="translate(190 1180)"><rect x="-80" y="-60" width="200" height="260" rx="30" fill="#e9eef2" opacity=".92"/><rect x="-80" y="60" width="200" height="140" rx="20" fill="#ff7aa8" opacity=".8"/><circle cx="20" cy="-70" r="44" fill="#222"/></g>
    <g transform="translate(860 1220)"><rect x="-110" y="-70" width="220" height="280" rx="30" fill="#e9eef2" opacity=".92"/><rect x="-110" y="40" width="220" height="170" rx="20" fill="#3fa9f5" opacity=".85"/><circle cx="0" cy="-80" r="50" fill="#1d4ed8"/></g>
    <rect x="430" y="1250" width="240" height="160" rx="20" fill="#222"/><rect x="460" y="1230" width="40" height="30" fill="#c00"/><rect x="600" y="1230" width="40" height="30" fill="#333"/>`,
  // Rear lights at dusk
  luces: () => SKY('#1e2a4a', '#f08a5d') + building(-20, 700, 380, 600, '#2a2f45', '#f5c86b') + building(720, 640, 380, 660, '#262b40', '#f5c86b') +
    road(1250) + carRear(540, 1380, 1.25, '#5a6474', false) +
    `<g opacity=".55"><ellipse cx="290" cy="1460" rx="150" ry="70" fill="#ff3b3b" filter="url(#gl)"/><ellipse cx="790" cy="1460" rx="150" ry="70" fill="#ff3b3b"/></g>
     <circle cx="200" cy="1460" r="40" fill="#ffb02e" opacity=".9"/>`,

  // ---- Part 2: driving position (Revista DGT "Conductor, un puesto a medida") ----
  // Side view of the driver: arms and legs slightly bent
  volante: () => SKY('#26324a', '#101622') + DRIVER(0) +
    `<g fill="none" stroke="#F28A30" stroke-width="9" stroke-linecap="round"><path d="M520 905 A60 60 0 0 1 585 940"/><path d="M690 1050 A60 60 0 0 1 735 1100"/></g>`,
  // Backrest almost vertical; a reclined ghost seat in red
  respaldo: () => SKY('#26324a', '#101622') +
    `<path d="M300 1100 L120 640 Q110 600 150 590 L200 580 Q240 575 250 615 L400 1080 Z" fill="none" stroke="#E0394B" stroke-width="10" stroke-dasharray="26 18"/>` + DRIVER(0) +
    `<g transform="translate(330 1140)"><path d="M0 0 L0 -420" stroke="#fff" stroke-width="6" stroke-dasharray="16 14"/><path d="M0 -300 A300 300 0 0 1 -90 -286" fill="none" stroke="#2BD46B" stroke-width="10"/></g>`,
  // Windshield from the driver's seat, eye line at mid-height
  parabrisas: () => `<rect width="1080" height="1920" fill="#0f141c"/>` + WINDSHIELD() +
    `<path d="M70 860 L1010 860" stroke="#F28A30" stroke-width="10" stroke-dasharray="34 22"/>
     <g transform="translate(110 860)"><ellipse rx="54" ry="32" fill="#fff"/><circle r="22" fill="#1b2635"/><circle cx="7" cy="-7" r="7" fill="#fff"/></g>`,
  // Interior mirror framing the rear window, side mirror opened out
  retrovisor: () => `<rect width="1080" height="1920" fill="#0f141c"/>` + WINDSHIELD() +
    `<rect x="535" y="430" width="10" height="150" fill="#1a1d22"/>
     <g transform="translate(540 700)"><rect x="-330" y="-130" width="660" height="260" rx="90" fill="#15181d"/>
      <clipPath id="rm"><rect x="-305" y="-108" width="610" height="216" rx="74"/></clipPath>
      <g clip-path="url(#rm)"><rect x="-305" y="-108" width="610" height="216" fill="#2a3242"/><path d="M-250 -80 L250 -80 L300 108 L-300 108 Z" fill="#9CC7EE"/>
       <path d="M-60 0 L60 0 L200 108 L-200 108 Z" fill="#4a4e57"/><rect x="-305" y="-108" width="610" height="40" fill="#1b2130"/>
       <g transform="translate(0 40) scale(.32)">${carFront('#E0394B')}</g></g></g>
     <g transform="translate(930 1060)"><path d="M-120 -80 Q40 -110 110 -40 L120 70 Q40 110 -120 80 Z" fill="#15181d"/><path d="M-100 -60 Q30 -85 90 -30 L98 55 Q30 85 -100 62 Z" fill="#9CC7EE"/><path d="M-100 20 L98 10 L98 55 Q30 85 -100 62 Z" fill="#4a4e57"/></g>`,
  // Seat belt over the shoulder, snug (front view)
  cinturon: () => SKY('#26324a', '#101622') +
    `<path d="M260 1920 L260 560 Q260 470 360 460 L720 460 Q820 470 820 560 L820 1920 Z" fill="#2b2f36"/><rect x="420" y="330" width="240" height="190" rx="70" fill="#33373f"/>
     <path d="M300 1920 L310 1020 Q320 880 420 850 L660 850 Q760 880 770 1020 L780 1920 Z" fill="#2563eb"/>
     <rect x="505" y="760" width="70" height="110" fill="#e9b48f"/><circle cx="540" cy="660" r="130" fill="#e9b48f"/>
     <path d="M410 640 Q410 510 540 510 Q670 510 670 640 Q620 570 540 575 Q460 572 410 640 Z" fill="#3a2a1f"/>
     <path d="M700 860 L380 1400" stroke="#1b1f27" stroke-width="64" stroke-linecap="round"/><path d="M700 860 L380 1400" stroke="#3c4250" stroke-width="40" stroke-linecap="round"/>
     <path d="M330 1400 L760 1430" stroke="#1b1f27" stroke-width="64" stroke-linecap="round"/><path d="M330 1400 L760 1430" stroke="#3c4250" stroke-width="40" stroke-linecap="round"/>
     <rect x="310" y="1360" width="100" height="80" rx="14" fill="#9aa2ab"/><rect x="330" y="1385" width="60" height="30" rx="6" fill="#E0394B"/>
     <circle cx="700" cy="850" r="34" fill="none" stroke="#2BD46B" stroke-width="10"/>`,
  // ---- Part 3: breakdown on the road (DGT V-16, RGC 118.4 and 130) ----
  // Car stopped on the hard shoulder, hazards on and a V-16 on the roof
  averia: () => DUSK() + carRear(700, 1010, .82, '#d9dde3', false) + BEACON(700, 920, .8) + HAZARDS(700, 1010, .82),
  // V-16 close-up on the roof
  baliza: () => SKY('#1c2740', '#4a3b4a') + `<path d="M-60 1920 L-60 1200 Q540 1020 1140 1200 L1140 1920 Z" fill="#9e1b22"/><path d="M-60 1200 Q540 1020 1140 1200" stroke="#c9303a" stroke-width="18" fill="none"/>` +
    BEACON(540, 1110, 3.2),
  // Phone dialling 112 (the V-16 does not call anyone)
  telefono: () => DUSK() + carRear(700, 1010, .82, '#d9dde3', false) + BEACON(700, 920, .8) +
    `<g transform="translate(330 890) rotate(-8)"><rect x="-170" y="-300" width="340" height="600" rx="54" fill="#111"/><rect x="-150" y="-270" width="300" height="540" rx="36" fill="#f4f6f8"/>
     <text x="0" y="-40" text-anchor="middle" font-family="Inter" font-weight="800" font-size="150" fill="#111">112</text>
     <circle cx="0" cy="150" r="62" fill="#22A55A"/><path d="M-26 128 Q-30 160 0 178 L18 170 L10 150 L-2 154 Q-12 146 -10 132 L2 126 L-6 108 Z" fill="#fff"/></g>`,
  // Occupants out of the road, behind the guardrail
  salir: () => DUSK() + carRear(640, 1040, .8, '#d9dde3', false) + BEACON(640, 951, .78) + HAZARDS(640, 1040, .8) +
    PERSON(935, 985, .72, '#2563eb') + `<path d="M790 1080 Q850 1010 900 1000" stroke="#2BD46B" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="26 18"/>`,
  // High-visibility vest when you get out on an interurban road
  chaleco: () => DUSK() + carRear(560, 1040, .8, '#d9dde3', false) + HAZARDS(560, 1040, .8) + PERSON(860, 1020, 1.05, '#e6f21c', true),
  // Generic street (closing slide)
  calle: () => SKY('#ff9a62', '#ffd9a8') + building(-20, 640, 340, 640, '#b46f52', '#ffe7b0') + building(760, 580, 340, 700, '#8e5a4a', '#ffe7b0') +
    tree(420, 1000, .9) + road(1280) + carRear(560, 1420, 1.0, '#2b4c7e', false),
};

// ---- Part 4: autovía and glorieta (perspective highway kit + top-view roundabout) ----
const HZ = 700, FF = 1000, CH = 1.75;   // horizon, focal length, camera height (m)
const PJ = (X, Z) => [540 + FF * X / Z, HZ + FF * CH / Z];
const PQ = (x1, x2, z1, z2, fill, op = 1) => { const p = [PJ(x1, z1), PJ(x2, z1), PJ(x2, z2), PJ(x1, z2)].map(q => q.map(v => v.toFixed(1)).join(',')).join(' '); return `<polygon points="${p}" fill="${fill}" opacity="${op}"/>`; };
const dashes = (x, w = .15, gap = 12, len = 4.5) => Array.from({ length: 30 }, (_, k) => PQ(x - w / 2, x + w / 2, 4.2 + k * gap, 4.2 + k * gap + len, '#F2F2EE')).join('');
const carAt = (X, Z, col) => { const [x, y] = PJ(X, Z), k = FF / Z / 278; return carRear(x, y - 250 * k, k, col, false); };
const signAt = (X, Z, code, size = 1.5, h = 2.4) => { const [x, y] = PJ(X, Z), k = FF / Z;
  return `<rect x="${x - .05 * k}" y="${y - h * k}" width="${.1 * k}" height="${h * k}" fill="#8D939C"/><image href="signs/es/${code}.png" x="${x - size / 2 * k}" y="${y - (h + size) * k}" width="${size * k}" height="${size * k}"/>`; };
const blueSign = (X, Z, lines) => { const [x, y] = PJ(X, Z), k = FF / Z, w = 5.2 * k, h = 2.4 * k;
  return `<rect x="${x - .08 * k}" y="${y - 5 * k}" width="${.16 * k}" height="${5 * k}" fill="#8D939C"/><rect x="${x - w / 2}" y="${y - 5 * k - h}" width="${w}" height="${h}" rx="${.2 * k}" fill="#1F4DB8" stroke="#fff" stroke-width="${.08 * k}"/>` +
    lines.map((t, i) => `<text x="${x}" y="${y - 5 * k - h + (i + 1) * h / (lines.length + .4)}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${.62 * k}" fill="#fff">${t}</text>`).join(''); };
const cyclist = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-1.1" cy="-.62" r=".62" fill="none" stroke="#111" stroke-width=".09"/><circle cx="1.1" cy="-.62" r=".62" fill="none" stroke="#111" stroke-width=".09"/>
  <path d="M-1.1 -.62 L-.2 -.62 L.6 -1.3 L1.1 -.62 M-.2 -.62 L-.45 -1.35 M.6 -1.3 L.5 -1.55" stroke="#333" stroke-width=".1" fill="none"/>
  <path d="M-.35 -1.4 L.3 -2.25" stroke="#E6F21C" stroke-width=".42" stroke-linecap="round"/><circle cx=".42" cy="-2.62" r=".3" fill="#e9b48f"/><path d="M.12 -2.72 Q.42 -3.05 .74 -2.72 Z" fill="#E0394B"/>
  <path d="M-.2 -1.4 L-.1 -.9" stroke="#1f2937" stroke-width=".2"/></g>`;
// day highway: lanes = number of lanes in our direction (3.5 m each), our view over lane `me`
const HWY = (lanes = 3, opt = {}) => {
  const L = -3.5 * (lanes - (opt.me ?? 1)) - 1.75, R = L + 3.5 * lanes, SH = R + 2.5;
  let g = SKY('#4f93dc', '#cfe6f7') + cloud(170, 250, 1.1) + cloud(800, 360, .9) +
    `<path d="M0 ${HZ} L0 640 Q200 590 380 640 Q560 580 760 630 Q930 590 1080 620 L1080 ${HZ} Z" fill="#7FA36A"/><rect y="${HZ}" width="1080" height="${1920 - HZ}" fill="#86B25E"/>`;
  g += PQ(L - 1.2, SH + .4, 1.6, 900, '#4A4F58') + PQ(L - 3.5, L - 1.2, 1.6, 900, '#9AA0A8') ;   // road, median
  g += PQ(L - .25, L - .1, 1.6, 900, '#F2F2EE') + PQ(R - .07, R + .08, 1.6, 900, '#F2F2EE');   // edge lines
  for (let i = 1; i < lanes; i++) g += dashes(L + 3.5 * i);
  if (opt.accel) g += PQ(R, R + 3.5, 1.6, opt.accel, '#4A4F58') + dashes(R + .05, .22, 5, 2.5).replace(/<polygon/g, '<polygon data-a="1"');
  g += PQ(SH + .4, SH + .6, 1.6, 900, '#B7BCC3') + PQ(L - 3.6, L - 3.4, 1.6, 900, '#B7BCC3');   // guardrails
  return g;
};
const topCar = (x, y, ang, col, k = 1) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${k})"><rect x="-46" y="-26" width="92" height="52" rx="14" fill="#000" opacity=".25" transform="translate(4 5)"/>
  <rect x="-46" y="-26" width="92" height="52" rx="14" fill="${col}"/><rect x="10" y="-20" width="20" height="40" rx="5" fill="#1B2433"/><rect x="-30" y="-19" width="16" height="38" rx="5" fill="#1B2433"/></g>`;
const topBike = (x, y, ang) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(2.6)"><rect x="-26" y="-4" width="52" height="8" rx="4" fill="#222"/><circle cx="0" cy="0" r="11" fill="#E6F21C"/><circle cx="4" cy="0" r="7" fill="#E0394B"/></g>`;
// top view roundabout centred at (540, 1060)
const GLORIETA = (inner = 170, outer = 400) => {
  const cx = 540, cy = 980;
  let g = `<rect x="-1200" y="-600" width="3480" height="3200" fill="#86B25E"/>` +
    [[cx - 110, -600, 220, cy + 600], [cx - 110, cy, 220, 2600 - cy], [-1200, cy - 110, cx + 1200, 220], [cx, cy - 110, 2280 - cx, 220]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4A4F58"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="${outer}" fill="#4A4F58"/><circle cx="${cx}" cy="${cy}" r="${outer - 6}" fill="none" stroke="#F2F2EE" stroke-width="6" opacity=".0"/>
     <circle cx="${cx}" cy="${cy}" r="${(inner + outer) / 2}" fill="none" stroke="#F2F2EE" stroke-width="6" stroke-dasharray="34 30"/>
     <circle cx="${cx}" cy="${cy}" r="${inner + 22}" fill="#E8E3D3"/><circle cx="${cx}" cy="${cy}" r="${inner}" fill="#6FA34F"/>` +
    tree(cx - 50, cy - 40, .7) + tree(cx + 60, cy - 10, .6) +
    [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([dx, dy]) => `<line x1="${cx + dx * 1800}" y1="${cy + dy * 1800}" x2="${cx + dx * (outer + 40)}" y2="${cy + dy * (outer + 40)}" stroke="#F2F2EE" stroke-width="6" stroke-dasharray="40 34"/>`).join('');
  // give-way (dashed) lines on each entry, on the right-hand lane
  g += `<path d="M${cx + 8} ${cy - outer - 20} L${cx + 108} ${cy - outer - 20}" stroke="#fff" stroke-width="12" stroke-dasharray="18 12"/>
        <path d="M${cx - 108} ${cy + outer + 20} L${cx - 8} ${cy + outer + 20}" stroke="#fff" stroke-width="12" stroke-dasharray="18 12"/>
        <path d="M${cx - outer - 20} ${cy - 8} L${cx - outer - 20} ${cy - 108}" stroke="#fff" stroke-width="12" stroke-dasharray="18 12"/>
        <path d="M${cx + outer + 20} ${cy + 8} L${cx + outer + 20} ${cy + 108}" stroke="#fff" stroke-width="12" stroke-dasharray="18 12"/>`;
  return g;
};
// position on the ring (angle in degrees, 0 = right, counter-clockwise travel as seen from above)
const onRing = (deg, r, col) => { const a = deg * Math.PI / 180, x = 540 + r * Math.cos(a), y = 980 - r * Math.sin(a); return topCar(x, y, -deg - 90, col, 1.7); };
const arrowRing = r => `<path d="M${540 + r} 980 A${r} ${r} 0 0 0 ${540} ${980 - r}" fill="none" stroke="#FFD84A" stroke-width="22" stroke-linecap="round"/><polygon points="${540 - 6},${980 - r - 36} ${540 - 60},${980 - r} ${540 - 6},${980 - r + 36}" fill="#FFD84A"/>`;
const crossX = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="70" fill="#E0394B"/><path d="M-32 -32 L32 32 M32 -32 L-32 32" stroke="#fff" stroke-width="18" stroke-linecap="round"/></g>`;
const okTick = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="70" fill="#22A55A"/><path d="M-32 2 L-8 26 L34 -24" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const walker = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-24" r="14" fill="#e9b48f"/><rect x="-14" y="-10" width="28" height="40" rx="10" fill="#2563eb"/><path d="M-8 30 L-16 56 M8 30 L16 56" stroke="#1f2937" stroke-width="10" stroke-linecap="round"/></g>`;

const GZ = f => () => `<rect width="1080" height="1920" fill="#86B25E"/><g transform="translate(540 980) scale(.7) translate(-540 -980)">${f()}</g>`;
Object.assign(FOTO_SCENES, {
  // autovía cover: three lanes, blue A-6 style sign, traffic
  autovia: () => HWY(3, { me: 1 }) + blueSign(8.5, 34, ['AUTOVÍA', 'A-6 · Madrid']) + carAt(-5.25, 16, '#E0394B') + carAt(-1.75, 26, '#2b4c7e') + carAt(1.75, 6.5, '#f4f6f8'),
  // joining from the acceleration lane
  incorporacion: () => HWY(2, { me: 2, accel: 40 }) + carAt(-1.75, 13, '#2b4c7e') + carAt(-5.25, 24, '#9aa0a8') + carAt(1.75, 6, '#E0394B') + signAt(7.5, 14, 'R-1', 1.4),
  // keep right: car in the right lane, others for overtaking
  'carril-derecho': () => HWY(3, { me: 1 }) + carAt(1.75, 6, '#f4f6f8') + carAt(-1.75, 16, '#2b4c7e') + carAt(-5.25, 30, '#E0394B') +
    `<path d="M832 1240 L832 1130" stroke="#22A55A" stroke-width="26" stroke-linecap="round"/><polygon points="782,1150 832,1070 882,1150" fill="#22A55A"/>`,
  // missed the exit: reversing is forbidden
  'marcha-atras': () => HWY(2, { me: 1 }) + blueSign(7.5, 22, ['SALIDA 23', 'Toledo']) + carAt(4.3, 11, '#f4f6f8') +
    `<path d="M930 1000 L930 1220" stroke="#E0394B" stroke-width="26" stroke-linecap="round"/><polygon points="880,1200 930,1280 980,1200" fill="#E0394B"/>` + crossX(930, 1110, 1.1),
  // stopping on the hard shoulder to look at the phone
  'arcen-movil': () => HWY(2, { me: 1 }) + carAt(4.3, 11, '#2b4c7e') + carAt(-1.75, 9, '#E0394B') +
    `<g transform="translate(250 1020) rotate(-8)"><rect x="-90" y="-160" width="180" height="320" rx="30" fill="#111"/><rect x="-78" y="-144" width="156" height="288" rx="20" fill="#cfe6f7"/>
     <rect x="-56" y="-110" width="112" height="22" rx="8" fill="#1F4DB8"/><rect x="-56" y="-70" width="80" height="18" rx="8" fill="#9aa0a8"/><rect x="-56" y="-40" width="100" height="18" rx="8" fill="#9aa0a8"/></g>` + crossX(340, 900, .9),
  // cyclist on the hard shoulder of an autovía
  'bici-arcen': () => HWY(2, { me: 1 }) + blueSign(-8.5, 40, ['AUTOVÍA']) + (() => { const [x, y] = PJ(3.7, 10); return cyclist(x, y, FF / 10); })() + carAt(-1.75, 8, '#f4f6f8') + carAt(1.75, 26, '#E0394B'),
  // roundabout cover
  glorieta: GZ(() => GLORIETA() + onRing(200, 330, '#E0394B') + onRing(320, 240, '#2b4c7e') + onRing(70, 330, '#f4f6f8') + topCar(598, 500, 90, '#F28A30', 1.7)),
  // who goes first: the one already inside
  'glorieta-prioridad': GZ(() => GLORIETA() + onRing(78, 335, '#2b4c7e') + topCar(598, 500, 90, '#F28A30', 1.7) + okTick(720, 700) + crossX(440, 500, .9)),
  // direction: leave the centre on your left (counter-clockwise from above)
  'glorieta-sentido': GZ(() => GLORIETA() + arrowRing(285) + onRing(300, 285, '#F28A30') + onRing(140, 285, '#2b4c7e')),
  // overtaking inside a roundabout
  'glorieta-adelantar': GZ(() => GLORIETA() + onRing(240, 340, '#2b4c7e') + onRing(262, 240, '#F28A30') + okTick(830, 1250, .9)),
  // group of cyclists already in the roundabout
  'glorieta-ciclistas': GZ(() => GLORIETA() + [0, 1, 2, 3].map(i => { const a = (52 + i * 14) * Math.PI / 180; return topBike(540 + 340 * Math.cos(a), 980 - 340 * Math.sin(a), -(52 + i * 14) - 90); }).join('') +
    topCar(598, 500, 90, '#F28A30', 1.7) + crossX(740, 500, .9)),
  // pedestrians walk round, never across the island
  'glorieta-peaton': GZ(() => GLORIETA() + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${440 + i * 36}" y="470" width="20" height="100" fill="#F2F2EE"/>`).join('') +
    walker(320, 560, 2.2) + `<path d="M350 660 L500 860" stroke="#E0394B" stroke-width="14" stroke-dasharray="28 20"/>` + crossX(440, 780, .9) +
    `<path d="M370 520 L420 520" stroke="#22A55A" stroke-width="14" stroke-linecap="round"/><polygon points="420,498 460,520 420,542" fill="#22A55A"/>`),
  // closing slide
  'glorieta-fin': GZ(() => GLORIETA() + onRing(200, 330, '#E0394B') + onRing(20, 235, '#2b4c7e') + onRing(110, 330, '#f4f6f8')),
});

window.FOTO_SCENES = FOTO_SCENES;
})();
