"""Escuta o microfone em segundo plano.

Duas palmas ativam o Jarvis. Depois ele grava a fala até ficar em silêncio,
transcreve o texto, pede a resposta para a ponte local e fala a resposta com o Kokoro.

Uso (no PowerShell, a partir da pasta jarvis):
    & $env:JARVIS_PYTHON server\\escuta.py

Requer: py -m pip install sounddevice numpy SpeechRecognition
A transcrição usa o serviço de voz do Google, então precisa de internet.
A resposta é tocada com winsound, que já vem com o Python no Windows.
"""

import io
import json
import os
import sys
import tempfile
import time
import urllib.request
import wave

PONTE = os.environ.get('JARVIS_PONTE', 'http://127.0.0.1:5181')
VOZ_KOKORO = os.environ.get('JARVIS_VOZ_KOKORO', 'pf_dora')
SR = 16000
BLOCO = 512  # ~32 ms por bloco
DURACAO_BLOCO = BLOCO / SR


class DetectorPalmas:
    """Detecta duas palmas com intervalo entre elas. Recebe a energia (RMS) de cada bloco."""

    def __init__(self, janela_min=0.2, janela_max=1.2, refratario=0.15):
        self.janela_min = janela_min
        self.janela_max = janela_max
        self.refratario = refratario
        self.primeira = None
        self.ultima_palma = None

    def processar(self, energia, limiar, t):
        if energia < limiar:
            return False
        # Um mesmo som forte ocupa vários blocos. Ignora o que vem logo depois da última palma.
        if self.ultima_palma is not None and t - self.ultima_palma < self.refratario:
            return False
        self.ultima_palma = t

        if self.primeira is None or t - self.primeira > self.janela_max:
            self.primeira = t
            return False
        if t - self.primeira >= self.janela_min:
            self.primeira = None
            return True
        return False


class GravadorFala:
    """Grava depois da ativação e encerra no silêncio. Retorna o estado a cada bloco."""

    def __init__(self, silencio_fim=1.2, espera_max=6.0, duracao_max=20.0):
        self.silencio_fim = silencio_fim
        self.espera_max = espera_max
        self.duracao_max = duracao_max
        self.fala_comecou = False
        self.silencio = 0.0
        self.blocos = []

    def processar(self, bloco, energia, limiar_fala):
        self.blocos.append(bloco)
        decorrido = len(self.blocos) * DURACAO_BLOCO

        if decorrido >= self.duracao_max:
            return 'fim'
        if energia >= limiar_fala:
            self.fala_comecou = True
            self.silencio = 0.0
        elif self.fala_comecou:
            self.silencio += DURACAO_BLOCO
            if self.silencio >= self.silencio_fim:
                return 'fim'
        elif decorrido >= self.espera_max:
            return 'cancelado'
        return 'continua'


def pedir(caminho, corpo, tempo_limite=150):
    dados = json.dumps(corpo).encode('utf-8')
    req = urllib.request.Request(
        f'{PONTE}{caminho}', data=dados, headers={'Content-Type': 'application/json'}, method='POST'
    )
    with urllib.request.urlopen(req, timeout=tempo_limite) as resposta:
        return resposta.read()


def falar(texto):
    audio = pedir('/api/voz/kokoro', {'texto': texto, 'voz': VOZ_KOKORO})
    if sys.platform != 'win32':
        print('Resposta (sem áudio neste sistema):', texto)
        return
    import winsound

    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as arquivo:
        arquivo.write(audio)
        caminho = arquivo.name
    winsound.PlaySound(caminho, winsound.SND_FILENAME)
    os.remove(caminho)


def conversar(texto, historico):
    dados = json.loads(pedir('/api/conversar', {'texto': texto, 'historico': historico}))
    return dados['resposta']


def main():
    import numpy as np
    import sounddevice as sd
    import speech_recognition as sr

    reconhecedor = sr.Recognizer()
    historico = []

    print('Calibrando o ruído do ambiente por 1 segundo, fique em silêncio...')
    with sd.InputStream(samplerate=SR, channels=1, dtype='float32', blocksize=BLOCO) as fluxo:
        amostras = []
        for _ in range(int(1.0 / DURACAO_BLOCO)):
            bloco, _ = fluxo.read(BLOCO)
            amostras.append(float(np.sqrt(np.mean(bloco[:, 0] ** 2))))
        ruido = float(np.median(amostras))
        limiar_palma = float(os.environ.get('JARVIS_LIMIAR_PALMA', max(0.15, ruido * 10)))
        limiar_fala = max(0.03, ruido * 4)
        print(f'Ruído={ruido:.4f} | limiar de palma={limiar_palma:.3f} | limiar de fala={limiar_fala:.3f}')
        print('Pronto. Bata duas palmas para ativar o Jarvis.')

        detector = DetectorPalmas()
        ultimo_aviso = 0.0
        while True:
            bloco, _ = fluxo.read(BLOCO)
            x = bloco[:, 0]
            energia = float(np.sqrt(np.mean(x ** 2)))
            agora = time.monotonic()
            if energia >= limiar_palma and agora - ultimo_aviso > 0.3:
                print(f'  som forte detectado (energia {energia:.3f})')
                ultimo_aviso = agora
            if not detector.processar(energia, limiar_palma, agora):
                continue

            print('Jarvis ativado. Pode falar.')
            gravador = GravadorFala()
            estado = 'continua'
            while estado == 'continua':
                bloco, _ = fluxo.read(BLOCO)
                x = bloco[:, 0]
                energia = float(np.sqrt(np.mean(x ** 2)))
                estado = gravador.processar(x.copy(), energia, limiar_fala)

            if estado == 'cancelado' or not gravador.fala_comecou:
                print('Nada foi dito. Voltando a escutar.')
                continue

            pcm = (np.clip(np.concatenate(gravador.blocos), -1, 1) * 32767).astype(np.int16)
            buffer = io.BytesIO()
            with wave.open(buffer, 'wb') as wav:
                wav.setnchannels(1)
                wav.setsampwidth(2)
                wav.setframerate(SR)
                wav.writeframes(pcm.tobytes())

            try:
                audio = sr.AudioData(pcm.tobytes(), SR, 2)
                pergunta = reconhecedor.recognize_google(audio, language='pt-BR')
            except sr.UnknownValueError:
                print('Não entendi. Voltando a escutar.')
                continue
            except sr.RequestError as erro:
                print(f'Falha no serviço de voz (verifique a internet): {erro}')
                continue

            print(f'Você disse: {pergunta}')
            try:
                resposta = conversar(pergunta, historico)
            except Exception as erro:  # ponte fora do ar ou Claude Code com erro
                print(f'Não consegui falar com a ponte: {erro}')
                continue

            print(f'Jarvis: {resposta}')
            historico.append({'quem': 'usuario', 'texto': pergunta})
            historico.append({'quem': 'jarvis', 'texto': resposta})
            historico = historico[-12:]
            falar(resposta)
            print('Bata duas palmas para ativar de novo.')


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('\nEscuta encerrada.')
