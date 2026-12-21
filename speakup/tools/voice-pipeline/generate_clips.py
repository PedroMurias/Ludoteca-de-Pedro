#!/usr/bin/env python3
"""SpeakUp! clip generator — offline, adult-run, no pupil data.

Engines:
  kokoro      (default, RECOMMENDED) Apache-2.0 code+weights, en-GB voices.
              pip install kokoro soundfile
  voicestudio Uses a locally running VoiceStudio (debpalash/VoiceStudio) HTTP
              API. REFUSES the default OmniVoice engine (weights CC-BY-NC,
              non-commercial). Allowed: voxcpm2, moss-tts-nano, cosyvoice3,
              kittentts (see voices.json / README.md).
  kitten      KittenTTS (MIT, English only, CPU) — prototypes/samples only;
              needs the native `espeak` library on the machine.

Output matches the app exactly (core.js VNORM/VHASH):
  audio/{who}/{fnv1a(normalised sentence)}.mp3  +  audio/manifest.js

Usage:
  python3 generate_clips.py --engine kokoro --texts sample_texts.txt --out ../../app
  python3 generate_clips.py --engine voicestudio --vs-engine voxcpm2 --texts phrases.txt --out ../../app
"""
import argparse, hashlib, json, re, sys
from pathlib import Path

BLOCKED = {"omnivoice", "voice-studio-default", "xtts", "xtts-v2", "f5-tts"}
ALLOWED_VS = {"voxcpm2", "moss-tts-nano", "cosyvoice3", "kittentts", "gpt-sovits", "sherpa-onnx"}

def vnorm(s: str) -> str:
    s = s.lower().replace("’", "'").replace("‘", "'")
    s = re.sub(r"[^a-z0-9'?! ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def vhash(s: str) -> str:  # FNV-1a 32-bit, identical to core.js VHASH
    h = 0x811C9DC5
    for ch in s:
        h ^= ord(ch); h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")

def sentences(text: str):
    text = text.replace("“", "").replace("”", "").replace('"', "").replace("…", "...")
    return [x.strip() for x in re.split(r"(?<=[.!?:])\s+", text) if re.search(r"[a-zA-Z]", x)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", default="kokoro", choices=["kokoro", "voicestudio", "kitten"])
    ap.add_argument("--vs-engine", default="voxcpm2")
    ap.add_argument("--vs-url", default="http://127.0.0.1:8000", help="Local VoiceStudio backend")
    ap.add_argument("--texts", required=True, help="UTF-8 file, one line per character line: who<TAB>text  (who optional, default arthur)")
    ap.add_argument("--out", required=True, help="SpeakUp! app folder (contains audio/ and audio/manifest.js)")
    ap.add_argument("--speed", type=float, default=0.92)
    a = ap.parse_args()

    if a.engine == "voicestudio" and a.vs_engine.lower() in BLOCKED:
        sys.exit(f"REFUSED: '{a.vs_engine}' weights are non-commercial (CC-BY-NC/CPML). Pick one of {sorted(ALLOWED_VS)}.")
    if a.engine == "voicestudio" and a.vs_engine.lower() not in ALLOWED_VS:
        sys.exit(f"Unknown VoiceStudio engine '{a.vs_engine}'. Allowed: {sorted(ALLOWED_VS)} (license-checked in README.md).")

    voices = json.loads((Path(__file__).parent / "voices.json").read_text())
    lines = []
    for raw in Path(a.texts).read_text(encoding="utf-8").splitlines():
        raw = raw.strip()
        if not raw or raw.startswith("#"): continue
        who, _, txt = raw.partition("\t")
        if not txt: who, txt = "arthur", who
        lines.append((who.strip().lower(), txt.strip()))

    synth = None
    if a.engine == "kokoro":
        try:
            from kokoro import KPipeline
            synth = ("kokoro", KPipeline(lang_code="b"))  # 'b' = British English
        except ImportError:
            sys.exit("Kokoro not installed:  pip install kokoro soundfile")
    elif a.engine == "kitten":
        try:
            from kittentts import KittenTTS
            synth = ("kitten", KittenTTS("KittenML/kitten-tts-nano-0.2"))
        except Exception as e:
            sys.exit(f"KittenTTS unavailable ({e}). It needs the native espeak library; see samples/README.md.")

    import subprocess, tempfile
    out = Path(a.out); manifest = {}
    man_path = out / "audio" / "manifest.js"
    if man_path.exists():
        m = re.search(r"window\.VMAN=(\{.*\})", man_path.read_text())
        if m: manifest = {k: set(v.split(",")) if v else set() for k, v in json.loads(m.group(1)).items()}

    for who, text in lines:
        vcfg = voices["characters"].get(who, voices["characters"]["arthur"])
        for sn in sentences(text):
            h = vhash(vnorm(sn)); dest_dir = out / "audio" / who; dest_dir.mkdir(parents=True, exist_ok=True)
            dest = dest_dir / f"{h}.mp3"
            if dest.exists(): manifest.setdefault(who, set()).add(h); continue
            wav = Path(tempfile.mktemp(suffix=".wav"))
            if a.engine == "kokoro":
                import soundfile as sf
                audio = None
                for _, _, au in synth[1](sn, voice=vcfg["kokoro"], speed=a.speed):
                    audio = au if audio is None else __import__("numpy").concatenate([audio, au])
                sf.write(wav, audio, 24000)
            elif a.engine == "kitten":
                audio = synth[1].generate(sn, voice=vcfg.get("kitten", "expr-voice-2-f"))
                synth[1].save(str(wav), audio)
            else:  # voicestudio local API
                import urllib.request
                payload = json.dumps({"engine": a.vs_engine, "text": sn, "voice": vcfg.get("voicestudio_ref", ""), "language": "en-GB", "speed": a.speed}).encode()
                req = urllib.request.Request(a.vs_url.rstrip("/") + "/api/tts", data=payload, headers={"Content-Type": "application/json"})
                try:
                    wav.write_bytes(urllib.request.urlopen(req, timeout=300).read())
                except Exception as e:
                    sys.exit(f"VoiceStudio not reachable at {a.vs_url} ({e}). Start VoiceStudio locally, select engine '{a.vs_engine}' in its Model Manager, and retry. Endpoint path may differ by version — check its local API docs.")
            if Path("ffmpeg").exists() or subprocess.run(["which", "ffmpeg"], capture_output=True).returncode == 0:
                subprocess.run(["ffmpeg", "-y", "-i", str(wav), "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-q:a", "4", str(dest)], capture_output=True)
            else:
                dest = dest.with_suffix(".wav"); dest.write_bytes(wav.read_bytes())
            manifest.setdefault(who, set()).add(vhash(vnorm(sn)))
            print("ok", who, dest.name, sn[:60])
    man_path.parent.mkdir(parents=True, exist_ok=True)
    man_path.write_text("window.VMAN=" + json.dumps({k: ",".join(sorted(v)) for k, v in manifest.items()}) + ";\n")
    print("manifest updated:", man_path)

if __name__ == "__main__":
    main()
