# Legal verification protocol

Every rule, number, fine or point value that appears **on screen or in the caption** must be checked in this run against an official source, and recorded in the spec's `sources[]`.

## Official sources (in order of authority)
| What | Where |
|---|---|
| Driving rules, signs, traffic lights, priority, overtaking, speed | Reglamento General de Circulación (RD 1428/2003), consolidated text: https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514 |
| Infractions, fines, points, alcohol sanctions | Ley sobre Tráfico y Seguridad Vial (RDL 6/2015): https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722 (points: anexo II) |
| Licences, exam, canje | Reglamento General de Conductores (RD 818/2009): https://www.boe.es/buscar/act.php?id=BOE-A-2009-9481 and https://sede.dgt.gob.es |
| Signs: code, official name, image, definition | Catálogo de señales verticales de circulación, tomo I (RD 465/2025 annex, BOE-A-2025-12199, PDF pp. 35–140), already extracted to `renderer/signs/es/catalog.json` |
| Official explanations, statistics, campaigns | https://www.dgt.es and https://revista.dgt.es |

Blogs, autoescuela sites and other TikTokers are **not** sources. Use them for ideas only.

## How to check
1. Fetch the consolidated BOE text. It is a large HTML page. Extract the relevant block (for example, search for "luz roja no intermitente"), not the whole page.
2. Read the **current wording** ("Última actualización…") and the change notes under the article. Take into account amendments that take effect at a later date.
3. Quote the exact reference in `ref` (article and apartado, or anexo and apdo.) and set `checked` to today's date.
4. If the screen copy simplifies the rule, make sure the simplification is still true in every exam scenario. If it is not, add the exception to the explain scene.

## Known traps (from past checks; still re-verify every time)
- **RD 465/2025 (in force 01/07/2025) renumbered and rewrote parts of the RGC.** Traffic-light meanings are in **anexo I, apdo. 4** (4.2: circular lights for vehicles); art. 143 only lists the types. Art. 146 is now "Señales de indicación". Old citations from autoescuela material are often wrong.
- **RD 518/2026** amended the RGC with effect from **01/10/2026**, including anexo I 4.2.d (flashing amber) and the rules for emergency lanes in traffic jams, passing immobilised vehicles and cyclist distance. Covered in VIDEO-16.
- The **20 km/h reduction when overtaking cyclists only applies outside built-up areas** (fuera de poblado). VIDEO-6 and VIDEO-11 had to be corrected for this.
- There is no "right turn on red" in Spain. The green arrow (4.2.g) and flashing amber (4.2.d) are what allow you to proceed. A black arrow on red (4.2.f) restricts that movement.

## Verified facts log
Add a line each time you verify something, so future runs know where to look. Still re-check before reuse.
| Date | Fact | Reference |
|---|---|---|
| 2026-11-28 | P-4 is officially «Glorieta»; P-20a «Paso para peatones», P-24a «Paso de animales en libertad (jabalíes)», P-35 «Trenzado» exist; S-28 is «Zona de estancia y juego». Don't claim any of them is "new" without checking the previous catalog | RD 465/2025 catálogo, tomo I |
| 2026-11-28 | Where overtaking is prohibited, you may overtake cyclists (and mopeds, VMP, pedestrians, animals…) using the opposite lane if it's safe and their speed allows; this is one of the RGC exceptions to "never cross the solid line" | RGC art. 88.2 (text since 01/10/2026) + anexo I apdo. 4 M-2 |
| 2026-11-28 | Overtaking cyclists: ≥ 1.5 m lateral distance; outside built-up areas, at least 20 km/h below the limit; a group of cyclists = one unit | RGC art. 85.4 (text since 01/10/2026) |
| 2026-11-28 | R-308 prohibits parking but NOT stopping; R-307 prohibits both. R-100 = no vehicles in either direction; R-101 = no entry | Catálogo de señales, RD 465/2025 |
| 2026-11-28 | Outside built-up areas with 2+ lanes per direction: drive normally in the rightmost lane; others only when traffic/road advise it and without hindering the vehicle behind | RGC art. 31.1 (text since 01/10/2026) |
| 2026-11-28 | Breaking lane-use rules = infracción grave; graves = 200 € | LSV (RDL 6/2015) art. 76.c and art. 80.1 |
| 2026-11-28 | Motorways: minimum 60 km/h without justified cause, even with no other traffic; exceptions for traffic/vehicle/road; if you can't reach it and there's rear-end risk, use hazard lights; grave | RGC art. 49.1–49.4 |
| 2026-11-28 | Phone while driving prohibited; only hands-free (no hands, no earphones). Holding it: grave 200 € + 6 points (annex II ord. 8); other manual use, e.g. touching it in a holder: 200 € + 3 points (ord. 20) | RGC 18.2; LSV 76.g, 80.1, annex II |
| 2026-11-28 | Priority vehicles: facilitate passage by moving right or stopping if needed; police behind with flashing red light ahead → stop on the right in front of it and stay inside | RGC art. 69 (text since 01/10/2026) |
| 2026-11-28 | Joining a road: yield; on an acceleration lane check at its start (even stopping) and reach adequate speed by its end; not yielding = grave | RGC art. 72.1, 72.4, 72.5 |
| 2026-11-29 | Order of precedence: agents > temporary signs/beacons > traffic lights > vertical signs > road markings; same type → most restrictive | RGC art. 133 |
| 2026-11-29 | Unsigned junction: yield to the right; except paved road, rails, inside roundabout, motorway | RGC art. 57.1 |
| 2026-11-29 | Overtake on the left; right if the vehicle ahead turns/stops left, trams in the centre, urban 2+ lanes; no overtaking on blind bends/crests, crossings (pedestrian, cycle, rail), junctions (except roundabouts, two-wheelers…), single-lane tunnels | RGC arts. 82, 87 |
| 2026-11-29 | Speed limits urban 20/30/50 (+80 motorway in town) and interurban by vehicle type | RGC arts. 48, 50 |
| 2026-11-29 | With STOP / give-way you yield to the priority road whichever side traffic comes from; R-2 = stop at the line and yield | RGC 56.5; catálogo R-2 |
| 2026-11-29 | High beams: switch to dipped as soon as you could dazzle anyone (oncoming even if they don't, or via the mirror); if dazzled, slow down even to a stop; no alternate flashing for other purposes; grave | RGC 100.2, 102.1–102.4 |
| 2026-11-30 | Alcohol: 0.5 g/l blood / 0.25 mg/l air (cyclists too); novices (2 years) and professionals 0.3 / 0.15; very serious offence 500 € (1,000 € above double the limit or repeat); points 4 (0.25–0.50) / 6 (>0.50), novices 4 (0.15–0.30) / 6 (>0.30); crime above 0.60 mg/l or 1.2 g/l, or when driving under the influence | RGC 20; LSV 77.c, 80, annex II; Código Penal 379.2 |
| 2026-11-30 | Theory exam: covers traffic rules «especialmente señalización, reglas de prioridad y limitaciones de velocidad» + 15 more subjects; min 30 / max 50 questions; pass valid 2 years | RD 818/2009 annex V.B.1, annex VI, art. 53.1 |
| 2026-11-28 | A fixed red light prohibits passing; vehicles must not pass the light or the stop line | RGC anexo I 4.2.a |
| 2026-11-28 | Green arrow: you may go that way whatever the other light, with caution, letting others pass | RGC anexo I 4.2.g |
| 2026-11-28 | Black arrow on red/amber: limits that light's meaning to the arrow's movement | RGC anexo I 4.2.f |
| 2026-11-28 | Flashing amber: take extra care and, where applicable, give way | RGC anexo I 4.2.d (text in force since 01/10/2026) |
