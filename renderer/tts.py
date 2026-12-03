#!/usr/bin/env python3
"""Spanish voice-over for "historia" videos, with word timings for the captions.

    python3 renderer/tts.py job.json out_dir

job.json: {"voice": "kokoro:em_alex", "speed": 1.05, "beats": [{"say": "texto con ==énfasis=="}]}
Writes out_dir/voice.wav and out_dir/timings.json:
    {"beats": [{"start", "end", "words": [{"w", "hl", "start", "end"}]}]}

Engines (chosen by the "voice" prefix):
  eleven:<voice_id> ElevenLabs (eleven_multilingual_v2). Needs ELEVENLABS_API_KEY. One request per
                  beat; the API returns per-character timings, so captions are exactly in sync.
                  On any error the renderer falls back to the free Piper voice and warns.
  azure:<voice>   Microsoft Azure neural TTS, native Castilian, e.g. azure:es-ES-AlvaroNeural (default)
                  or azure:es-ES-ElviraNeural. Needs AZURE_SPEECH_KEY (or a proxy that injects it)
                  and AZURE_SPEECH_REGION (default westeurope). The whole script goes in ONE request
                  (the free tier allows ~20 requests/min) with long breaks between clauses; the audio
                  is then cut at those breaks.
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


class AzureEngine:
    BREAK_MS = 700

    def __init__(self, voice, speed, region=None):
        import os
        self.voice, self.rate = voice, 24000
        self.region = region or os.environ.get("AZURE_SPEECH_REGION", "westeurope")
        self.key = os.environ.get("AZURE_SPEECH_KEY", "injected-by-proxy")
        self.pct = f"{round((speed - 1) * 100):+d}%"

    def _request(self, ssml):
        import time, urllib.error
        url = f"https://{self.region}.tts.speech.microsoft.com/cognitiveservices/v1"
        req = urllib.request.Request(url, data=ssml.encode("utf-8"), method="POST", headers={
            "Ocp-Apim-Subscription-Key": self.key, "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "riff-24khz-16bit-mono-pcm", "User-Agent": "marchas-renderer"})
        for attempt in range(5):
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = r.read()
                break
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 4:
                    time.sleep(15 * (attempt + 1)); continue
                raise RuntimeError(f"Azure TTS HTTP {e.code}: {e.read()[:300]!r}") from None
        import io
        with wave.open(io.BytesIO(data), "rb") as w:
            self.rate = w.getframerate()
            return array("h", w.readframes(w.getnframes()))

    def _ssml(self, clauses):
        from xml.sax.saxutils import escape
        body = f'<break time="{self.BREAK_MS}ms"/>'.join(escape(c) for c in clauses)
        return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-ES">'
                f'<voice name="{self.voice}"><prosody rate="{self.pct}">{body}</prosody></voice></speak>')

    def pcm(self, text):
        return self._request(self._ssml([text]))

    def batch(self, clauses):
        """One request for the whole script, cut at the inserted breaks."""
        audio = self._request(self._ssml(clauses))
        win = int(self.rate * 0.01)
        frames = [max(abs(x) for x in audio[i:i + win]) if audio[i:i + win] else 0 for i in range(0, len(audio), win)]
        loud = max(frames) or 1
        silent = [f < loud * 0.02 for f in frames]
        runs, i = [], 0
        while i < len(silent):
            if silent[i]:
                j = i
                while j < len(silent) and silent[j]: j += 1
                if (j - i) * 10 >= 250 and i > 0 and j < len(silent): runs.append((j - i, i, j))
                i = j
            else:
                i += 1
        need = len(clauses) - 1
        if len(runs) < need:
            raise RuntimeError(f"could only find {len(runs)} of {need} clause breaks")
        cuts = sorted(sorted(runs, reverse=True)[:need], key=lambda r: r[1])
        out, prev = [], 0
        for _, a, b in cuts:
            mid = (a + b) // 2 * win
            out.append(audio[prev:mid]); prev = mid
        out.append(audio[prev:])
        return out


class PiperEngine:
    def __init__(self, voice, speed, tmp):
        from piper import PiperVoice, SynthesisConfig
        voice, _, spk = voice.partition("#")            # es_ES-sharvard-medium#1 = speaker 1 (female)
        self.v = PiperVoice.load(str(voice_path(voice)))
        self.rate = self.v.config.sample_rate
        # more variation in pitch and timing = less robotic (Piper's own defaults are 0.667 / 0.8)
        self.cfg = SynthesisConfig(speaker_id=int(spk) if spk else None, length_scale=1 / speed, noise_scale=0.62, noise_w_scale=0.75)
        self.tmp = tmp

    def pcm(self, text):
        with wave.open(str(self.tmp), "wb") as w:
            self.v.synthesize_wav(text, w, syn_config=self.cfg)
        with wave.open(str(self.tmp), "rb") as r:
            return array("h", r.readframes(r.getnframes()))


def split_at_pauses(audio, rate, n, min_ms=45):
    """Cut one utterance into n pieces at its n-1 longest internal pauses (None if it can't)."""
    if n <= 1:
        return [audio]
    win = max(1, int(rate * 0.01))
    frames = [max(abs(x) for x in audio[i:i + win]) if audio[i:i + win] else 0 for i in range(0, len(audio), win)]
    loud = max(frames) or 1
    silent = [f < loud * 0.03 for f in frames]
    runs, i = [], 0
    while i < len(silent):
        if silent[i]:
            j = i
            while j < len(silent) and silent[j]: j += 1
            if (j - i) * 10 >= min_ms and i > 2 and j < len(silent) - 2: runs.append((j - i, i, j))
            i = j
        else:
            i += 1
    if len(runs) < n - 1:
        return None
    cuts = sorted(sorted(runs, reverse=True)[:n - 1], key=lambda r: r[1])
    out, prev = [], 0
    for _, a, b in cuts:
        mid = (a + b) // 2 * win
        out.append(audio[prev:mid]); prev = mid
    out.append(audio[prev:])
    return out


def syllables(word):
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", word.lower())))


def trim(samples, rate, thr=350):
    """Drop leading/trailing silence (keeps 30 ms either side)."""
    pad = int(rate * 0.03)
    idx = [i for i, s in enumerate(samples) if abs(s) > thr]
    if not idx:
        return samples[:0]
    return samples[max(0, idx[0] - pad): idx[-1] + pad]


def tokens_of(text):
    """Words of a voice line with their ==highlight== flag (punctuation sticks to the word)."""
    toks, hl = [], False
    for part in re.split(r"(==)", text):
        if part == "==":
            hl = not hl; continue
        for w_ in part.split():
            if toks and not re.search(r"\w", w_): toks[-1] = (toks[-1][0] + w_, toks[-1][1])
            else: toks.append((w_, hl))
    return toks


def eleven_main(job, out, voice_id, speed):
    """ElevenLabs path: natural voice + exact word timings from the character alignment."""
    import base64, os, subprocess, tempfile, urllib.error
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        raise RuntimeError("ELEVENLABS_API_KEY is not set")
    model = job.get("eleven_model", "eleven_multilingual_v2")
    rate = 44100
    says = [b.get("say", "") for b in job["beats"]]
    track, t, beats = array("h"), 0.0, []
    for k, b in enumerate(job["beats"]):
        start, words = t, []
        plain = re.sub(r"\s+", " ", says[k].replace("==", "")).strip()
        if plain:
            body = {"text": plain, "model_id": model,
                    "previous_text": " ".join(x.replace("==", "") for x in says[max(0, k - 1):k]) or None,
                    "next_text": says[k + 1].replace("==", "") if k + 1 < len(says) else None,
                    "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True,
                                       "speed": max(0.7, min(1.2, speed))}}
            body = {a: v for a, v in body.items() if v is not None}
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128",
                                         data=json.dumps(body).encode(), method="POST",
                                         headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    res = json.loads(r.read())
            except urllib.error.HTTPError as e:
                raise RuntimeError(f"ElevenLabs HTTP {e.code}: {e.read()[:300]!r}") from None
            with tempfile.TemporaryDirectory() as td:
                mp3 = Path(td) / "a.mp3"; mp3.write_bytes(base64.b64decode(res["audio_base64"]))
                raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(rate), "-"], capture_output=True, check=True).stdout
            pcm = array("h", raw)
            al = res.get("alignment") or res.get("normalized_alignment") or {}
            chars, st, en = al.get("characters", []), al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
            aligned = "".join(chars)
            cur = 0
            for w_, h in tokens_of(says[k]):
                i = aligned.find(w_, cur)
                if i < 0:   # alignment text differs (normalised numbers…): estimate from the previous word
                    s0 = words[-1]["end"] - t if words else 0.0
                    words.append({"w": w_, "hl": h, "start": round(t + s0, 3), "end": round(t + s0 + 0.25, 3)}); continue
                j = min(i + len(w_) - 1, len(en) - 1)
                words.append({"w": w_, "hl": h, "start": round(t + st[i], 3), "end": round(t + en[j], 3)})
                cur = i + len(w_)
            track.extend(pcm); t += len(pcm) / rate
        gap = max(GAP_BETWEEN_BEATS + float(b.get("pad", 0)), float(b.get("min", 0)) - (t - start))
        track.extend(array("h", [0]) * int(rate * gap)); t += gap
        beats.append({"start": round(start, 3), "end": round(t, 3), "words": words})
    with wave.open(str(out / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(track.tobytes())
    (out / "timings.json").write_text(json.dumps({"duration": round(t, 3), "engine": "eleven", "beats": beats}, ensure_ascii=False))
    print(f"voice (ElevenLabs): {t:.1f}s, {len(beats)} beats", file=sys.stderr)


def main(job_path, out_dir):
    import os
    job = json.loads(Path(job_path).read_text())
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    name, speed = job.get("voice") or "azure:es-ES-AlvaroNeural", float(job.get("speed", 1.1))
    # ElevenLabs wins when it is configured (key + voice), whatever the spec says
    if os.environ.get("ELEVENLABS_API_KEY") and os.environ.get("ELEVENLABS_VOICE_ID") and not name.startswith("eleven:"):
        name = "eleven:" + os.environ["ELEVENLABS_VOICE_ID"]
    if name.startswith("eleven:"):
        try:
            return eleven_main(job, out, name.split(":", 1)[1], speed)
        except Exception as e:
            fb = job.get("fallback") or "es_ES-sharvard-medium#1"
            print(f"WARNING: ElevenLabs failed ({e}); falling back to Piper {fb}", file=sys.stderr)
            (out / "VOICE_FALLBACK.txt").write_text(f"ElevenLabs failed: {e}\nUsed Piper {fb} instead.\n")
            name = fb
    if name.startswith("azure:"):
        eng = AzureEngine(name.split(":", 1)[1], speed, job.get("region"))
    elif name.startswith("kokoro:"):
        eng = KokoroEngine(name.split(":", 1)[1], speed)
    else:
        eng = PiperEngine(name, speed, out / "_clause.wav")

    # every clause of every beat, in order
    # (a clause made only of "==" markers, e.g. after "?==", is merged into the previous one)
    plan = []
    for b in job["beats"]:
        cl = []
        for c in re.findall(r"[^,;:.?!…]+[,;:.?!…]*", b["say"]):
            if not re.search(r"\w", c.replace("==", "")):
                if cl: cl[-1] += c
                continue
            cl.append(c)
        plan.append(cl)
    flat = [c.replace("==", "").strip() for cl in plan for c in cl]
    natural = False
    def piper_by_beat(e):
        # Fluent mode: every SENTENCE is synthesised in one go (natural intonation), with a short
        # natural pause between sentences; inside a sentence the clauses share the audio by syllables.
        out = []
        for cl in plan:
            sent = []
            for k, c in enumerate(cl):
                sent.append(c)
                if re.search(r"[.?!…]=*\s*$", c.strip()) or k == len(cl) - 1:
                    pcm = trim(e.pcm(" ".join(x.replace("==", "").strip() for x in sent)), e.rate)
                    w = [sum(syllables(x) + 0.4 for x in c2.split()) or 1 for c2 in sent]; tot = sum(w); acc = 0
                    for j, wk in enumerate(w):
                        a = int(len(pcm) * acc / tot); acc += wk; b = len(pcm) if j == len(w) - 1 else int(len(pcm) * acc / tot)
                        seg = pcm[a:b]
                        if j == len(w) - 1:   # breath between sentences
                            seg = seg + array("h", [0]) * int(e.rate * (0.26 if sent[-1].strip().rstrip("=")[-1:] in "?!" else 0.2))
                        out.append(seg)
                    sent = []
        return out
    try:
        if isinstance(eng, PiperEngine):
            audio, natural = piper_by_beat(eng), True
        else:
            audio = eng.batch(flat) if hasattr(eng, "batch") else [eng.pcm(c) for c in flat]
    except Exception as e:
        if not name.startswith("azure:"):
            raise
        # never block a render: fall back to the native-Spanish Piper voice, loudly
        fb = job.get("fallback") or "es_ES-sharvard-medium#1"
        print(f"WARNING: Azure voice failed ({e}); falling back to Piper {fb}", file=sys.stderr)
        (out / "VOICE_FALLBACK.txt").write_text(f"Azure failed: {e}\nUsed Piper {fb} instead.\n")
        eng = PiperEngine(fb, speed, out / "_clause.wav")
        audio, natural = piper_by_beat(eng), True
    rate = eng.rate
    audio_iter = iter(audio)

    track = array("h")
    t = 0.0
    beats = []
    for clauses in plan:
        start = t
        words_out = []
        hl = False                      # a highlight can span several clauses
        for clause in clauses:
            pcm = next(audio_iter)
            if not natural: pcm = trim(pcm, rate)
            dur = len(pcm) / rate
            # words with their highlight flag (==word== or ==several words==)
            toks = []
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
            p = 0.0 if natural else PAUSE.get(clause.strip()[-1:], 0.06)   # natural mode keeps the voice's own pauses
            track.extend(array("h", [0]) * int(rate * p))
            t += p
        jb = job["beats"][len(beats)]
        gap = GAP_BETWEEN_BEATS + float(jb.get("pad", 0))   # pad = silent seconds (countdowns)
        gap = max(gap, float(jb.get("min", 0)) - (t - start))   # min = the beat lasts at least this long
        track.extend(array("h", [0]) * int(rate * gap))
        t += gap
        beats.append({"start": round(start, 3), "end": round(t, 3), "words": words_out})
    (out / "_clause.wav").unlink(missing_ok=True)
    with wave.open(str(out / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(track.tobytes())
    engine = "azure" if isinstance(eng, AzureEngine) else "kokoro" if isinstance(eng, KokoroEngine) else "piper"
    (out / "timings.json").write_text(json.dumps({"duration": round(t, 3), "engine": engine, "beats": beats}, ensure_ascii=False))
    print(f"voice: {t:.1f}s, {len(beats)} beats", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:3])
