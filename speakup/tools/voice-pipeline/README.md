# SpeakUp! — Pipeline de voz mejorado (2026-12-21)

## Veredicto en una frase
**No sustituyas Kokoro por el motor por defecto de VoiceStudio.** El problema no es
Kokoro (Apache-2.0, comercial, en-GB nativo): es *qué voces de Kokoro y con qué
prosodia* se generaron los clips, y que el fallback del dispositivo suena robótico.
VoiceStudio es útil como **mesa de trabajo local** para probar/generar, pero su
motor por defecto **no puede ir a un producto para centros**.

## VoiceStudio auditado (github.com/debpalash/VoiceStudio, leído 2026-12-21)
- App: Electron + FastAPI, AGPL-3.0 (uso comercial de la *app* permitido; si la
  modificas y la sirves por red, copyleft AGPL). Beta activa, repo de 2026.
- 16 motores TTS / 11 ASR, catálogo de 646 idiomas (cifra del proyecto, depende
  del motor; no verificada idioma a idioma).
- **Motor por defecto `k2-fsa/OmniVoice`: código Apache-2.0 pero PESOS CC-BY-NC
  (no comercial)** + tokenizer con términos Boson Higgs Audio 2 / Meta Llama.
  → Prohibido para clips de un SpeakUp! que se ofrezca/cobre a centros.
  La licencia comercial de VoiceStudio **no** relicencia estos pesos.
- Motores dentro de VoiceStudio con licencia compatible (verificar siempre la
  ficha del modelo concreto en el Model Manager antes de generar en serio):

| Motor | Licencia (según README del repo) | Inglés | CPU | Uso en SpeakUp! |
|---|---|---|---|---|
| VoxCPM2 | Apache-2.0 | Sí (30 idiomas) | CUDA/CPU | **Candidato A**: clonación/diseño de voz, expresivo |
| MOSS-TTS-Nano | Apache-2.0 | Sí (20) | CPU | **Candidato B**: ligero, ideal VM/PC del cole |
| CosyVoice 3 | Apache-2.0 | Sí (9+18 dialectos) | CUDA/CPU | Candidato C: calidad alta, más pesado |
| KittenTTS | MIT | Solo inglés | CPU | **Candidato D**: el más ligero para muestras/prototipos |
| GPT-SoVITS | MIT | Sí (5) | CUDA/CPU | Clonación; pipeline más manual |
| Sherpa-ONNX | Apache-2.0 | Sí (20+) | CPU | Runtime, no la mejor calidad expresiva |
| IndexTTS 2.5 | Licencia Bilibili | EN sí | CUDA/CPU | ❌ Evitar sin revisar licencia |
| OmniVoice (defecto) | **CC-BY-NC pesos** | Sí | CUDA/CPU/MPS | ❌ **No comercial** |

Fuera de VoiceStudio, la comparación que decide:
- **Kokoro-82M (actual): Apache-2.0 código Y pesos, comercial ✅.** 8 voces
  británicas (`bf_alice, bf_emma, bf_isabella, bf_lily, bm_daniel, bm_fable,
  bm_george, bm_lewis`); las británicas están graduadas por el propio proyecto
  por debajo de las americanas (bf_emma B-, resto C/D) — de ahí parte de la
  sensación "robótica": probablemente se usaron voces/velocidad no óptimas.
- Piper: motor GPL-3.0 y licencia **por voz** (dataset) — trampa legal por voz.
- XTTS-v2 / F5-TTS: pesos no comerciales ❌.

## Plan recomendado (decisión de Pedro pendiente)
1. **Fase 1 (gratis, segura, ya preparada):** regenerar los clips con Kokoro
   usando la matriz de voces de `voices.json` (bf_emma para Emma/Lily con pitch
   del juego, bm_fable para Arthur — narrador —, bm_george para Ben), velocidad
   0.92 normal / 0.78 lenta (las mismas que usa `core.js` en reproducción) y
   pausas reales entre frases. Script: `generate_clips.py --engine kokoro`.
2. **Fase 2 (A/B real):** con VoiceStudio en local, generar **las mismas 12
   frases de `sample_texts.txt`** con VoxCPM2 y MOSS-TTS-Nano y comparar a
   ciegas con Kokoro. Solo si ganan claramente se migra el grueso de clips.
   Script: `generate_clips.py --engine voicestudio --vs-engine voxcpm2`.
   VoiceStudio expone API local/MCP; el script usa su HTTP local si está
   arrancado y si no, falla con instrucciones — nunca sube audio a ningún cloud.
3. **Fallback en el navegador (ya mejorado en la app):** `js/voice.js` ordena
   las voces del dispositivo; `voices.json` documenta el orden deseado
   en-GB natural > Google UK > femenina UK > cualquier en-GB > en.
   No hay TTS de red: en tablets de cole sin internet, clips o nada.

## Formato de salida (compatible con la app, sin tocar core.js)
- Ruta: `audio/{who}/{hash}.mp3`, hash = FNV-1a de la frase normalizada
  (`VNORM`/`VHASH` de `core.js`, replicados en el script).
- `audio/manifest.js`: `window.VMAN={who:"hash,hash,..."}`.
- MP3 mono 24 kHz, loudness normalizada con ffmpeg si está disponible.
- Las grabaciones del alumnado **no** intervienen: esto son solo voces de los
  personajes, generadas offline por un adulto.

## Requisitos
- Kokoro: `pip install kokoro soundfile` (~330 MB de pesos, CPU vale).
- VoiceStudio: clonar el repo, instalar el motor elegido en su Model Manager.
  En esta VM (1,5 CPU / 6 GB, sin GPU) los motores grandes no son viables para
  generar la librería entera; sí para la muestra de 12 frases en un PC con GPU
  o con paciencia en CPU (MOSS-Nano / KittenTTS).
- Muestra en esta entrega: ver `samples/` — si está vacía, el motivo y el
  comando exacto para generarla están en `samples/README.md`.

## Lo que NO se ha hecho (honestidad)
- No se ha escuchado ningún audio generado en esta sesión.
- No se ha regenerado la librería completa de clips (son miles de frases de
  `js/data/*` + `talk.js`/`engine.js`): hacerlo sin que Pedro elija motor/voz
  quemaría horas y podría ir en la dirección equivocada.
