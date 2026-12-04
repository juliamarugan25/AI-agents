# «Marchas Toons» (format `toon`)

Cartoon episodes: character cars with faces and moods, painted top-down worlds, close-up reaction shots, speech bubbles, then a quiz, the reveal (with the BOE reference), the fine and the CTA. Rendered by `renderer/toon.html`; the first second is Julia's cover screen (`cover`, same fields as a template hook), so it is the thumbnail. Julia loved this look (2026-12-03): use it for funny explainers of everyday rules.

Story recipe (25–45 s): **setup** (character + situation, 4–6 s) → **conflict / gag** (honk, skid, panic) → **quiz** (dimmed frozen scene, 5 s countdown) → **consequence or right way** → **reveal** → optional **fine** → **cta** with the cast. One rule per episode. Characters keep their names and colours across episodes (Pepe orange, Rosa blue, Carlos purple with sunglasses, Lola teal, Paco yellow, Lucía green).

```jsonc
{
  "id": "toon-04-…", "format": "toon", "title": "Marchas Toons #4 · …", "episode": "Ep. 4 · …",
  "cover": { "tag": "Marchas Toons · Ep. 4", "lines": [ … ], "icon": "sign:R-1", "stamp": "…", "footer": "…" },
  "cast": { "pepe": { "kind": "car|ambulance|police|truck|bike|tractor", "color": "#F09264", "name": "Pepe", "plate": "PEPE", "endExpr": "love" } },
  "shots": [ {
    "dur": 5.5,
    "view": "map" | "face" | "burst",
    "map": "autovia" | "rotonda" | "carretera" | "tunel",   // map view only
    "line": "continua" | "discontinua",          // carretera centre line
    "items": [ { "type": "cone", "x", "y" }, { "type": "sign", "code": "R-305", "x", "y", "size" } ],
    "cam": { "keys": [[t, x, y, zoom], …] } | { "follow": "pepe", "dy": -170, "x": 540, "zoom": 1.3 },
    "say": "narration with ==highlight==",       // ≤ 22 words; shown as a card now, read by the voice later
    "actors": [ { "id": "pepe", "at": [x, y, headingDeg],
                  "motion": [ { "t": [t0, t1], "to": [x, y], "ease": "inout|linear|in|out|back", "ey": "linear" },
                              { "t": [t0, t1], "orbit": [cx, cy, r, a0, a1] } ],
                  "expr": [[t, "happy|neutral|smug|cool|shock|panic|angry|sad|dizzy|love"]],
                  "props": [[t0, t1, "sunglasses|notes|steam|sweat|hearts|stars|alert|zzz|blush|flash|shake"]],
                  "brake": [[t0, t1]], "skid": [[t0, t1]],
                  "lights": [[t, "off|pos|cruce|largo"]],   // visible in the tunnel darkness
                  "look": [[t, [x, y]]] } ],
    "face": { "id": "pepe", "expr": [[0, "shock"]], "props": [[0, 2, "sweat"]] },   // face view
    "cast": ["pepe", "rosa"],                     // burst view: faces along the bottom
    "bubbles": [ { "who": "pepe" | "face", "at": 1, "to": 3, "text": "…", "name": "PEPE", "style": "shout|think", "dx": 0, "dy": -180, "tail": 50, "down": false } ],
    "quiz": { "tag", "question", "options": [2–3], "countdown": 5, "prompt" },  "dim": true,
    "reveal": { "verdict", "options", "correct", "explain", "source" },
    "fine": { "why", "amount", "stamp", "law" },
    "cta": { "text", "next" },
    "fx": [ { "type": "shake|flash|zoom", "at": 1.1 } ], "sfx": [[t, "honk|skid|siren|boing|slide|ding|pop|whoosh|stamp|tada|buzz"]]
  } ]
}
```

World coordinates are screen pixels at zoom 1 (1080×1920); y grows downwards, heading 0 = up.
- **autovia**: lanes at x = 340 (left), 540, 740 (right). Traffic goes up (y decreasing). About 600–750 px/s reads as motorway speed. Each shot starts again at y = 0.
- **carretera**: two-way rural road with fields. Our lane x = 660 going up, oncoming lane x = 420 (heading 180), hard shoulder for bikes around x = 815. Set the `line` per shot.
- **tunel**: two lanes (x = 440 and 640) going up. The portal is at y ≈ -40: everything above is dark, so use `lights` (headlight cones, wall lamps).
- Cast extras: `bike` (a cyclist with a helmet; its close-up is the rider's face; props `hic`, `blush`), `tractor` (`trailer: true` adds hay bales), `police` (blue lights).
- **rotonda**: centre (540, 960), circulating lane radius 290. Traffic goes anticlockwise on screen, so the angle *decreases*: the bottom of the ring is a = 90 and the east exit is a = 0. Arms are 300 px wide. Entry lanes are on the right-hand side: the south arm enters at x = 615 and stops around y = 1480. Exits leave on the right-hand side too: east at y = 1035.

Check `--preview` (contact sheet) and spot frames before the full render: bubbles must not leave the screen, cars must not overlap, and nothing important may sit under the TikTok UI (right edge x > 900 from y 700–1500, bottom 350 px). **Voice (Luca, ElevenLabs):** add `"voice": {"model": "eleven:tPj27q4aRdkqwcZ2tKGY", "speed": 1.05}` only when Julia approves spending credits on that episode (she publishes it). The narrator reads, for each shot, `vo` (voice only, not shown) or else `say` (the card, whose words then follow the voice). Give the quiz, reveal, fine and cta shots a `vo`, and write numbers in words ("cero coma veinticinco"). Each shot stretches to fit its line, and the quiz countdown runs in silence after it. Render voiced toons in GitHub Actions, where the key is. Without the key, the free Piper voice is used and the renderer warns.

Other shot fields: `notif` `{at, app, from, text, icon}` slides a phone notification in. The prop `phone` puts a glowing phone in the character's hand (top-down and close-up).

**More (eps 8–9):** `night: true` on a map shot darkens the whole world, so only headlights show (`lights`, with long `largo` beams). The fx `{type: "glare", at, dur, pts: [[x, y], …]}` is a blinding flash (the «two suns» gag). A face shot can set `bg` (e.g. night colours). The map `parking` has a one-way road at x = 420 going up and battery bays on the right (centres x = 700, y = k·180 + 90; park with heading 90). The prop `crown` is for the self-important driver. A fine can take `prefix: "hasta"` for minor fines.

## Style `pro` (2026-12-04) — the default from now on

Julia asked for no faces, eyes or kids' animation: "more professional". Add `"style": "pro"` to the spec:
- Cars are realistic top-down bodies (glass, roof, mirrors, real head/tail lights). Expressions and cute props (`expr`, `props` except `shake`/`flash`) are ignored; there are no `face` shots (the validator rejects them).
- Bubbles become dark callout labels (`shout` = red, `think` = white). Cards have soft shadows, the verdict is Grotesk, and there's no confetti. Motion is a short slide and fade with no overshoot, and view changes use a quick fade instead of the iris.
- `view: "board"` is a light grid backdrop for quiz/reveal/fine/cta/list shots. `view: "title"` with `title: {kicker, text, sub, top}` is a chapter or hook card.
- `list: {title, top, at, step, items: [{text, mark: "x"|"ok"|"1"}]}`: rows appear one by one (1–6 items).
- Annotations on map shots:
  - actor `badge: "A"` (letter on the roof);
  - actor `blink: [[t0, t1, "left"|"right"|"both"]]` (indicators);
  - actor `cabin: [[t0, t1]]` (interior light on: the outside goes darker and the cabin glows);
  - `paths: [{pts, at, dur, to, color}]` (dashed trajectory arrow);
  - `marks`: `{type: "ring", who|x,y, r, at, to, color}`, `{type: "impact", x, y, at, label, lx, ly}`, `{type: "gap", a, b, at, to, label, lx, color}` (a/b are `[x, y]` or `{who, dx, dy}`, so it follows the cars), `{type: "cross"|"check", who|x,y, dx, dy, at}`.
- sfx `thud` for impacts.

Formats built with it:
- **¿Quién tiene la culpa?** (`toon-culpa-*`): setup with badges A/B → the incident → frozen dimmed quiz "¿Quién incumple la norma?" → the right way (check) → reveal → fine → cta. Say "incumple la norma", never insurance liability.
- **Mitos al volante** (`toon-luz-interior`): sourced myth-busting.
- **Más falladas** (`toon-mas-falladas-*`): title + 4 quiz/reveal pairs (countdown 4) taken from an official or DGT-published list, each answer re-verified in the BOE.

Generators for the culpa specs (motion sampled from a braking model) can be rebuilt quickly. Keep collisions physically plausible: the car behind reacts about 0.6 s late, and nothing overlaps before the impact.
