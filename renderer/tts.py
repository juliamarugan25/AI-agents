#!/usr/bin/env python3
"""Spanish voice-over for "historia" videos, with word timings for the captions.

    python3 renderer/tts.py job.json out_dir

job.json: {"voice": "kokoro:em_alex", "speed": 1.05, "beats": [{"say": "texto con ==énfasis=="}]}
Writes out_dir/voice.wav and out_dir/timings.json:
    {"beats": [{"start", "end", "words": [{"w", "hl", "start", "end"}]}]}

Engines (chosen by the "voice" prefix):
  kokoro:<voice>  Kokoro-82M (Apache-2.0) via kokoro-onnx. Default kokoro:em_alex (male);
                  also ef_dora (female), em_santa. Drier and more natural than Piper.
  <piper voice>   Piper, e.g. es_ES-davefx-medium (CC0). Older default; more room echo.
Neither engine returns word timings, so each clause (split at punctuation) is synthesised
separately: the clause edges are exact, and the words inside a clause are spread by syllable
count. Models download on first use to ~/.cache/marchas/.
"""
import json, re, sys, urllib.request, wave
from array import array
from pathlib import Path

VOICE_DIR = Path.home() / ".cache" / "marchas" / "voices"
KOKORO_DIR = Path.home() / ".cache" / "marchas" / "kokoro"
KOKORO_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
KOKORO_FILES = ("kokoro-v1.0.int8.onnx", "voices-v1.0.bin")
HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/{loc}/{name}/{q}/{loc}-{name}-{q}.onnx"
PAUSE = {",": 0.07, ";": 0.12, ":": 0.12, ".": 0.18, "?": 0.2, "!": 0.2, "…": 0.32}   # snappy, TikTok pace
GAP_BETWEEN_BEATS = 0.06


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


class KokoroEngine:
    def __init__(self, voice, speed):
        from kokoro_onnx import Kokoro
        KOKORO_DIR.mkdir(parents=True, exist_ok=True)
        for f in KOKORO_FILES:
            if not (KOKORO_DIR / f).exists():
                print(f"downloading {KOKORO_URL}{f}", file=sys.stderr)
                urllib.request.urlretrieve(KOKORO_URL + f, str(KOKORO_DIR / f))
        self.k = Kokoro(str(KOKORO_DIR / KOKORO_FILES[0]), str(KOKORO_DIR / KOKORO_FILES[1]))
        self.voice, self.speed, self.rate = voice, speed, 24000

    def pcm(self, text):
        audio, sr = self.k.create(text, voice=self.voice, speed=self.speed, lang="es")
        self.rate = sr
        return array("h", (int(max(-1.0, min(1.0, float(x))) * 32767) for x in audio))


class PiperEngine:
    def __init__(self, voice, speed, tmp):
        from piper import PiperVoice, SynthesisConfig
        self.v = PiperVoice.load(str(voice_path(voice)))
        self.rate = self.v.config.sample_rate
        self.cfg = SynthesisConfig(length_scale=1 / speed, noise_scale=0.5, noise_w_scale=0.333)
        self.tmp = tmp

    def pcm(self, text):
        with wave.open(str(self.tmp), "wb") as w:
            self.v.synthesize_wav(text, w, syn_config=self.cfg)
        with wave.open(str(self.tmp), "rb") as r:
            return array("h", r.readframes(r.getnframes()))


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
    job = json.loads(Path(job_path).read_text())
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    name, speed = job.get("voice") or "kokoro:em_alex", float(job.get("speed", 1.05))
    eng = KokoroEngine(name.split(":", 1)[1], speed) if name.startswith("kokoro:") else PiperEngine(name, speed, out / "_clause.wav")
    eng.pcm("Hola.")   # warm-up, also fixes the sample rate
    rate = eng.rate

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
            pcm = trim(eng.pcm(plain.strip()), rate)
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
