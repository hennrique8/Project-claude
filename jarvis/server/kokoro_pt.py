"""Gera fala em português do Brasil com o Kokoro. Lê JSON na entrada padrão e escreve WAV na saída padrão.

Entrada: {"texto": "...", "voz": "pf_dora"}
Requer: pip install kokoro soundfile, e espeak-ng instalado no sistema.
"""

import io
import json
import sys

VOZES_PERMITIDAS = {"pf_dora", "pm_alex", "pm_santa"}


def main() -> int:
    try:
        from kokoro import KPipeline
        import numpy as np
        import soundfile as sf
    except ImportError as erro:
        print(f"kokoro_nao_instalado: {erro}", file=sys.stderr)
        return 2

    dados = json.loads(sys.stdin.read())
    texto = str(dados.get("texto", "")).strip()
    voz = dados.get("voz") or "pf_dora"
    if not texto:
        print("texto vazio", file=sys.stderr)
        return 1
    if voz not in VOZES_PERMITIDAS:
        print(f"voz desconhecida: {voz}", file=sys.stderr)
        return 1

    pipeline = KPipeline(lang_code="p")  # 'p' = português do Brasil
    trechos = [audio for _, _, audio in pipeline(texto, voice=voz, speed=1.0)]
    audio = np.concatenate(trechos) if trechos else np.zeros(1, dtype=np.float32)

    buffer = io.BytesIO()
    sf.write(buffer, audio, 24000, format="WAV")
    sys.stdout.buffer.write(buffer.getvalue())
    return 0


if __name__ == "__main__":
    sys.exit(main())
