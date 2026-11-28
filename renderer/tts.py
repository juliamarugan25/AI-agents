#!/usr/bin/env python3
"""Spanish voice-over for "historia" videos, with word timings for the captions.

    python3 renderer/tts.py job.json out_dir

job.json: {"voice": "es_ES-davefx-medium", "speed": 1.1, "beats": [{"say": "texto con ==énfasis=="}]}
Writes out_dir/voice.wav and out_dir/timings.json:
    {"beats": [{"start", "end", "words": [{"w", "hl", "start", "end"}]}]}

Piper does not return word timings for these voices, so each clause (split at punctuation)
is synthesised separately: the clause edges are exact, and the words inside a clause are
spread by syllable count. Voices: CC0 "davefx" (es_ES) by default, from rhasspy/piper-voices,
downloaded on first use to ~/.cache/marchas/voices.
"""
import json, re, sys, urllib.request, wave
from array import array
from pathlib import Path

VOICE_DIR = Path.home() / ".cache" / "marchas" / "voices"
HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/{loc}/{name}/{q}/{loc}-{name}-{q}.onnx"
PAUSE = {",": 0.14, ";": 0.2, ":": 0.2, ".": 0.3, "?": 0.3, "!": 0.3, "…": 0.35}
GAP_BETWEEN_BEATS = 0.12


def voice_path(voice):
    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    p = VOICE_DIR / f"{voice}.onnx"
    if not p.exists():
        loc, name, q = voice.rsplit("-", 2)[0], voice.split("-")[1], voice.rsplit("-", 1)[1]
        url = HF.format(loc=loc, name=name, q=q)
        for suffix in ("", ".json"):
            print(f"downloading {url}{suffix}", file=sys.stderr)
            urllib.request.urlretrieve(url + suffix, str(p) + suffix)
    return p


def syllables(word):
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", word.lower())))


def trim(samples, rate, thr=350):
    """Drop leading/trailing silence (keeps 30 ms either side)."""
    pad = int(rate * 0.03)
    idx = [i for i, s in enumerate(samples) if abs(s) > thr]
    if not idx:
        return samples[:0]
    return samples[max(0, idx[0] - pad): idx[-1] + pad]


def main(job_path, out_dir):
    from piper import PiperVoice, SynthesisConfig
    job = json.loads(Path(job_path).read_text())
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    voice = PiperVoice.load(str(voice_path(job.get("voice", "es_ES-davefx-medium"))))
    rate = voice.config.sample_rate
    cfg = SynthesisConfig(length_scale=1 / float(job.get("speed", 1.1)), noise_scale=0.6, noise_w_scale=0.7)

    track = array("h")
    t = 0.0
    beats = []
    for beat in job["beats"]:
        start = t
        words_out = []
        # clauses: text up to and including punctuation
        for clause in re.findall(r"[^,;:.?!…]+[,;:.?!…]*", beat["say"]):
            if not clause.strip():
                continue
            plain = clause.replace("==", "")
            tmp = out / "_clause.wav"
            with wave.open(str(tmp), "wb") as w:
                voice.synthesize_wav(plain.strip(), w, syn_config=cfg)
            with wave.open(str(tmp), "rb") as r:
                pcm = array("h", r.readframes(r.getnframes()))
            pcm = trim(pcm, rate)
            dur = len(pcm) / rate
            # words with their highlight flag (==word== or ==several words==)
            toks, hl = [], False
            for part in re.split(r"(==)", clause):
                if part == "==":
                    hl = not hl
                    continue
                for w_ in part.split():
                    if toks and not re.search(r"\w", w_):   # lone punctuation sticks to the previous word
                        toks[-1] = (toks[-1][0] + w_, toks[-1][1])
                    else:
                        toks.append((w_, hl))
            weights = [syllables(w_) + 0.4 for w_, _ in toks]
            total = sum(weights) or 1
            acc = t
            for (w_, h), wt in zip(toks, weights):
                d = dur * wt / total
                words_out.append({"w": w_, "hl": h, "start": round(acc, 3), "end": round(acc + d, 3)})
                acc += d
            track.extend(pcm)
            t += dur
            p = PAUSE.get(clause.strip()[-1:], 0.06)
            track.extend(array("h", [0]) * int(rate * p))
            t += p
        track.extend(array("h", [0]) * int(rate * GAP_BETWEEN_BEATS))
        t += GAP_BETWEEN_BEATS
        beats.append({"start": round(start, 3), "end": round(t, 3), "words": words_out})
    (out / "_clause.wav").unlink(missing_ok=True)
    with wave.open(str(out / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(track.tobytes())
    (out / "timings.json").write_text(json.dumps({"duration": round(t, 3), "beats": beats}, ensure_ascii=False))
    print(f"voice: {t:.1f}s, {len(beats)} beats", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:3])
