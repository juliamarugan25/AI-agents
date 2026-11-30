// Flat icon library for Marchas videos. Every icon is a 200x200 SVG in the
// channel palette (ink #1A2233, orange #F28A30, red #E0394B, yellow #FCE7A6).
// Use in specs by name ("icon": "stop"), or "speed:30" for a speed-limit sign,
// or any emoji as a fallback ("icon": "🚲").
const INK = '#1A2233', OR = '#F28A30', RED = '#E0394B', YEL = '#FCE7A6', GRN = '#1F9D55', BLU = '#3B82F6';
const svg = body => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

window.ICONS = {
  // channel logo (Julia's «Marchas.» icon)
  logo: `<svg viewBox="0 0 112 112" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="9" width="100" height="100" rx="24" fill="#121725"/><rect x="3" y="3" width="100" height="100" rx="24" fill="#FBEBB7" stroke="#121725" stroke-width="5"/><circle cx="53" cy="53" r="20" fill="#F09264"/><circle cx="53" cy="53" r="8" fill="#fff"/><circle cx="87.0" cy="53.0" r="4.3" fill="#121725"/><circle cx="82.4" cy="70.0" r="4.3" fill="#121725"/><circle cx="70.0" cy="82.4" r="4.3" fill="#121725"/><circle cx="53.0" cy="87.0" r="4.3" fill="#121725"/><circle cx="36.0" cy="82.4" r="4.3" fill="#121725"/><circle cx="23.6" cy="70.0" r="4.3" fill="#121725"/><circle cx="19.0" cy="53.0" r="4.3" fill="#121725"/><circle cx="23.6" cy="36.0" r="4.3" fill="#121725"/><circle cx="36.0" cy="23.6" r="4.3" fill="#121725"/><circle cx="53.0" cy="19.0" r="4.3" fill="#121725"/><circle cx="70.0" cy="23.6" r="4.3" fill="#121725"/><circle cx="82.4" cy="36.0" r="4.3" fill="#121725"/></svg>`,
  stop: svg(`<polygon points="62,8 138,8 192,62 192,138 138,192 62,192 8,138 8,62" fill="#C51C26"/>
    <text x="100" y="121" text-anchor="middle" font-family="Inter" font-weight="700" font-size="54" fill="#fff">STOP</text>`),
  ceda: svg(`<polygon points="12,22 188,22 100,182" fill="#fff" stroke="${RED}" stroke-width="20" stroke-linejoin="round"/>`),
  peligro: svg(`<polygon points="100,14 190,178 10,178" fill="#fff" stroke="${RED}" stroke-width="18" stroke-linejoin="round"/>
    <rect x="91" y="70" width="18" height="60" rx="8" fill="${INK}"/><circle cx="100" cy="152" r="11" fill="${INK}"/>`),
  prohibido: svg(`<circle cx="100" cy="100" r="88" fill="#fff" stroke="${RED}" stroke-width="22"/>`),
  'no-adelantar': svg(`<circle cx="100" cy="100" r="88" fill="#fff" stroke="${RED}" stroke-width="22"/>
    <rect x="44" y="76" width="44" height="58" rx="10" fill="${RED}"/><rect x="112" y="76" width="44" height="58" rx="10" fill="${INK}"/>`),
  semaforo: svg(`<rect x="62" y="8" width="76" height="184" rx="24" fill="${INK}"/>
    <circle cx="100" cy="48" r="24" fill="${RED}"/><circle cx="100" cy="100" r="24" fill="#5b6170"/><circle cx="100" cy="152" r="24" fill="#5b6170"/>`),
  'semaforo-ambar': svg(`<rect x="62" y="8" width="76" height="184" rx="24" fill="${INK}"/>
    <circle cx="100" cy="48" r="24" fill="#5b6170"/><circle cx="100" cy="100" r="24" fill="#FBBF24"/><circle cx="100" cy="152" r="24" fill="#5b6170"/>`),
  'semaforo-verde': svg(`<rect x="62" y="8" width="76" height="184" rx="24" fill="${INK}"/>
    <circle cx="100" cy="48" r="24" fill="#5b6170"/><circle cx="100" cy="100" r="24" fill="#5b6170"/><circle cx="100" cy="152" r="24" fill="#34D399"/>`),
  movil: svg(`<rect x="56" y="14" width="88" height="172" rx="18" fill="${INK}"/><rect x="66" y="32" width="68" height="130" rx="6" fill="${BLU}"/>
    <line x1="22" y1="22" x2="178" y2="178" stroke="${RED}" stroke-width="14" stroke-linecap="round"/>`),
  cinturon: svg(`<rect x="44" y="20" width="112" height="164" rx="30" fill="#fff" stroke="${INK}" stroke-width="10"/>
    <circle cx="100" cy="62" r="22" fill="${INK}"/><path d="M62 178 V118 a38 38 0 0 1 76 0 V178" fill="${INK}"/>
    <line x1="70" y1="96" x2="134" y2="170" stroke="${OR}" stroke-width="16" stroke-linecap="round"/>
    <rect x="116" y="150" width="30" height="20" rx="4" fill="#fff" stroke="${INK}" stroke-width="5"/>`),
  coche: svg(`<path d="M30 120 L48 72 Q54 58 70 58 H130 Q146 58 152 72 L170 120 Z" fill="${OR}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="20" y="116" width="160" height="46" rx="16" fill="${OR}" stroke="${INK}" stroke-width="8"/>
    <path d="M62 112 L72 78 H128 L138 112 Z" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <circle cx="58" cy="164" r="18" fill="${INK}"/><circle cx="142" cy="164" r="18" fill="${INK}"/>`),
  ciclista: svg(`<circle cx="54" cy="140" r="34" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="146" cy="140" r="34" fill="none" stroke="${INK}" stroke-width="10"/>
    <path d="M54 140 L86 88 H130 L146 140 M86 88 L106 140 H54" fill="none" stroke="${OR}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="122" cy="40" r="16" fill="${INK}"/><path d="M118 58 L104 92 L128 104" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`),
  alcohol: svg(`<path d="M60 20 H140 L132 110 Q128 150 100 150 Q72 150 68 110 Z" fill="${YEL}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M66 70 H134" stroke="${INK}" stroke-width="6"/><rect x="92" y="150" width="16" height="30" fill="${INK}"/><rect x="62" y="176" width="76" height="14" rx="6" fill="${INK}"/>
    <line x1="22" y1="22" x2="178" y2="178" stroke="${RED}" stroke-width="14" stroke-linecap="round"/>`),
  v16: svg(`<path d="M50 112 a50 50 0 0 1 100 0 Z" fill="${OR}" stroke="${INK}" stroke-width="8"/>
    <rect x="40" y="110" width="120" height="56" rx="12" fill="${INK}"/><text x="100" y="149" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="30" fill="#fff">V16</text>
    <g stroke="${OR}" stroke-width="9" stroke-linecap="round"><line x1="100" y1="18" x2="100" y2="40"/><line x1="40" y1="40" x2="54" y2="56"/><line x1="160" y1="40" x2="146" y2="56"/><line x1="12" y1="88" x2="32" y2="92"/><line x1="188" y1="88" x2="168" y2="92"/></g>`),
  'antiniebla-trasera': svg(`<rect x="10" y="10" width="180" height="180" rx="40" fill="${INK}"/>
    <path d="M118 52 a48 48 0 0 0 0 96 Z" fill="none" stroke="#FBBF24" stroke-width="10"/>
    <g stroke="#FBBF24" stroke-width="10" stroke-linecap="round"><line x1="70" y1="64" x2="104" y2="64"/><line x1="70" y1="100" x2="104" y2="100"/><line x1="70" y1="136" x2="104" y2="136"/><line x1="128" y1="56" x2="128" y2="144"/></g>`),
  'luz-cruce': svg(`<rect x="10" y="10" width="180" height="180" rx="40" fill="${INK}"/>
    <path d="M88 52 a48 48 0 0 1 0 96 Z" fill="none" stroke="#34D399" stroke-width="10"/>
    <g stroke="#34D399" stroke-width="10" stroke-linecap="round"><line x1="70" y1="62" x2="36" y2="80"/><line x1="70" y1="96" x2="36" y2="114"/><line x1="70" y1="130" x2="36" y2="148"/></g>`),
  agente: svg(`<circle cx="100" cy="58" r="30" fill="#F2C9A0" stroke="${INK}" stroke-width="7"/><path d="M64 44 Q100 10 136 44 Z" fill="${INK}"/>
    <path d="M52 190 V124 Q52 98 100 98 Q148 98 148 124 V190 Z" fill="#D9F04A" stroke="${INK}" stroke-width="8"/>
    <line x1="148" y1="120" x2="188" y2="70" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>`),
  rotonda: svg(`<circle cx="100" cy="100" r="88" fill="${BLU}"/>
    <g fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M100 42 A58 58 0 1 1 42 100"/></g>
    <polygon points="30,86 54,86 42,106" fill="#fff" transform="rotate(-20 42 96)"/>`),
  examen: svg(`<rect x="30" y="14" width="140" height="172" rx="14" fill="#fff" stroke="${INK}" stroke-width="9"/>
    <g stroke="#cfd4dc" stroke-width="12" stroke-linecap="round"><line x1="54" y1="58" x2="120" y2="58"/><line x1="54" y1="98" x2="120" y2="98"/><line x1="54" y1="138" x2="120" y2="138"/></g>
    <g stroke="${RED}" stroke-width="7" stroke-linecap="round"><path d="M136 50 l14 14 M150 50 l-14 14"/><path d="M136 90 l14 14 M150 90 l-14 14"/></g>
    <path d="M134 132 l8 8 l14 -16" stroke="${GRN}" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  reloj: svg(`<rect x="88" y="6" width="24" height="18" rx="4" fill="${INK}"/><circle cx="100" cy="112" r="80" fill="#fff" stroke="${INK}" stroke-width="9"/>
    <path d="M100 112 L100 40 A72 72 0 0 1 162 76 Z" fill="${'#F9C9D6'}"/><line x1="100" y1="112" x2="146" y2="80" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="112" r="9" fill="${INK}"/>`),
  calendario: svg(`<rect x="20" y="30" width="160" height="150" rx="18" fill="#fff" stroke="${INK}" stroke-width="9"/><rect x="20" y="30" width="160" height="42" rx="18" fill="${OR}"/>
    <text x="100" y="152" text-anchor="middle" font-family="Lexend" font-weight="800" font-size="72" fill="${INK}">7</text>
    <rect x="52" y="14" width="14" height="34" rx="6" fill="${INK}"/><rect x="134" y="14" width="14" height="34" rx="6" fill="${INK}"/>`),
  carnet: svg(`<rect x="10" y="40" width="180" height="120" rx="16" fill="#F9C9D6" stroke="${INK}" stroke-width="9"/>
    <circle cx="58" cy="96" r="24" fill="${INK}"/><path d="M28 148 a30 26 0 0 1 60 0" fill="${INK}"/>
    <g stroke="${INK}" stroke-width="10" stroke-linecap="round"><line x1="104" y1="80" x2="166" y2="80"/><line x1="104" y1="108" x2="150" y2="108"/></g>
    <text x="150" y="146" text-anchor="middle" font-family="Lexend" font-weight="800" font-size="30" fill="${RED}">B</text>`),
  puntos: svg(`<circle cx="100" cy="100" r="86" fill="${YEL}" stroke="${INK}" stroke-width="9"/>
    <text x="100" y="122" text-anchor="middle" font-family="Lexend" font-weight="800" font-size="64" fill="${RED}">−6</text>`),
  multa: svg(`<rect x="34" y="14" width="132" height="172" rx="12" fill="#fff" stroke="${INK}" stroke-width="9"/>
    <text x="100" y="80" text-anchor="middle" font-family="Lexend" font-weight="800" font-size="40" fill="${RED}">MULTA</text>
    <g stroke="#cfd4dc" stroke-width="10" stroke-linecap="round"><line x1="58" y1="112" x2="142" y2="112"/><line x1="58" y1="142" x2="120" y2="142"/></g>`),
  cerveza: svg(`<rect x="118" y="70" width="44" height="80" rx="20" fill="none" stroke="#121725" stroke-width="12"/>
    <rect x="40" y="46" width="96" height="140" rx="16" fill="#F5B83D" stroke="#121725" stroke-width="7"/>
    <path d="M40 66 q12 -34 32 -18 q14 -26 34 -6 q22 -16 30 14 v12 h-96 Z" fill="#fff" stroke="#121725" stroke-width="7" stroke-linejoin="round"/>
    <g stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"><line x1="64" y1="104" x2="64" y2="164"/><line x1="92" y1="104" x2="92" y2="164"/></g>`),
  check: svg(`<circle cx="100" cy="100" r="86" fill="#D3F2DF" stroke="${GRN}" stroke-width="10"/><path d="M58 102 l28 28 l56 -60" stroke="${GRN}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  cross: svg(`<circle cx="100" cy="100" r="86" fill="#F9C9D6" stroke="${RED}" stroke-width="10"/><path d="M66 66 l68 68 M134 66 l-68 68" stroke="${RED}" stroke-width="18" stroke-linecap="round"/>`),
  niveles: svg(`<rect x="12" y="140" width="38" height="44" rx="6" fill="#CDEFD9" stroke="${INK}" stroke-width="6"/><rect x="60" y="110" width="38" height="74" rx="6" fill="${YEL}" stroke="${INK}" stroke-width="6"/>
    <rect x="108" y="74" width="38" height="110" rx="6" fill="${OR}" stroke="${INK}" stroke-width="6"/><rect x="156" y="30" width="38" height="154" rx="6" fill="#F9C9D6" stroke="${INK}" stroke-width="6"/>`),
};
