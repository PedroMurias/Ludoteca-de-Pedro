# Samples — estado real (2026-12-21)

**No hay muestra de audio en esta carpeta. Motivo verificado, no una promesa:**

- Se instaló KittenTTS (MIT, el motor más ligero, CPU) en un venv de prueba:
  la instalación Python funcionó (`import kittentts` OK), pero al generar
  exige la librería nativa **espeak**, que no está en esta VM y no se pudo
  instalar (`apt-get install espeak-ng` → paquete no localizado, sin permisos
  de administración plenos). Sin espeak, KittenTTS y también Kokoro/Piper
  (phonemizer) no pueden arrancar aquí.
- Kokoro (~330 MB de pesos) y los motores de VoiceStudio (GPU recomendada)
  tampoco son una "prueba pequeña" razonable en esta VM de 1,5 CPU / 6 GB
  sin espeak.

**Para generar la muestra (5 min en el PC de Pedro o en un Codespace):**
```bash
# Opción Kokoro (recomendada)
pip install kokoro soundfile   # y espeak-ng del sistema
cd tools/voice-pipeline
python3 generate_clips.py --engine kokoro --texts sample_texts.txt --out ../../app
# Opción VoiceStudio: arrancar VoiceStudio, elegir VoxCPM2 en Model Manager
python3 generate_clips.py --engine voicestudio --vs-engine voxcpm2 --texts sample_texts.txt --out ../../app
```
Los clips caen en `app/audio/{personaje}/{hash}.mp3`, compatibles con la app.
**Nadie ha escuchado todavía estas voces en el contexto de SpeakUp!: la
elección final exige que Pedro las oiga (A/B con las mismas 12 frases).**
