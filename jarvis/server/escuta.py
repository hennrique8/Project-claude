"""Escuta o microfone em segundo plano.

Diga "Sogrinha" para ativar o Jarvis. Se a pergunta vier na mesma fala ("Sogrinha, que horas são?"),
ele responde direto. Se você disser só "Sogrinha", ele espera a pergunta na fala seguinte.
A resposta vem pela ponte local (Claude Code) e é falada com o Kokoro.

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
import unicodedata
import urllib.request
import wave

PONTE = os.environ.get('JARVIS_PONTE', 'http://127.0.0.1:5181')
VOZ_KOKORO = os.environ.get('JARVIS_VOZ_KOKORO', 'pf_dora')
PALAVRA_ATIVACAO = 'sogrinha'
SR = 16000
BLOCO = 512  # ~32 ms por bloco
DURACAO_BLOCO = BLOCO / SR
PRE_ROLAGEM = 8  # blocos guardados antes da fala, para não cortar o início da palavra
JANELA_CONVERSA = float(os.environ.get('JARVIS_JANELA', 40))  # segundos sem precisar dizer Sogrinha
PALAVRAS_ENCERRAR = ('tchau', 'encerrar', 'ate logo', 'pode parar')


class GravadorFala:
    """Espera uma fala, grava e encerra no silêncio. Retorna o estado a cada bloco."""

    def __init__(self, silencio_fim=1.2, duracao_max=20.0, espera_max=None):
        self.silencio_fim = silencio_fim
        self.duracao_max = duracao_max
        self.espera_max = espera_max  # None = espera sem limite de tempo
        self.espera = 0.0
        self.fala_comecou = False
        self.silencio = 0.0
        self.blocos = []

    def processar(self, bloco, energia, limiar_fala):
        if not self.fala_comecou:
            # Antes da fala, guarda só um pouco de início para não perder o começo.
            self.blocos.append(bloco)
            self.blocos = self.blocos[-PRE_ROLAGEM:]
            self.espera += DURACAO_BLOCO
            if energia >= limiar_fala:
                self.fala_comecou = True
                self.silencio = 0.0
            elif self.espera_max is not None and self.espera >= self.espera_max:
                return 'cancelado'
            return 'continua'

        self.blocos.append(bloco)
        if len(self.blocos) * DURACAO_BLOCO >= self.duracao_max:
            return 'fim'
        if energia >= limiar_fala:
            self.silencio = 0.0
        else:
            self.silencio += DURACAO_BLOCO
            if self.silencio >= self.silencio_fim:
                return 'fim'
        return 'continua'


def normalizar(texto):
    """Minúsculas e sem acento, para comparar com a palavra de ativação."""
    decomposto = unicodedata.normalize('NFKD', texto.lower())
    return ''.join(c for c in decomposto if not unicodedata.combining(c))


def separar_ativacao(texto):
    """Retorna (ativou, restante). O restante é a pergunta que veio depois da palavra."""
    norm = normalizar(texto)
    posicao = norm.find(PALAVRA_ATIVACAO)
    if posicao == -1:
        return False, ''
    restante = norm[posicao + len(PALAVRA_ATIVACAO):].strip(' ,.!?;:')
    return True, restante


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


def conversar(texto, historico, confirmado=False):
    corpo = {'texto': texto, 'historico': historico, 'confirmado': confirmado}
    dados = json.loads(pedir('/api/conversar', corpo))
    return dados['resposta']


def main():
    import numpy as np
    import sounddevice as sd
    import speech_recognition as sr

    reconhecedor = sr.Recognizer()
    historico = []

    def transcrever(gravador):
        if gravador is None:
            return None
        pcm =(np.clip(np.concatenate(gravador.blocos), -1, 1) * 32767).astype(np.int16)
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(SR)
            wav.writeframes(pcm.tobytes())
        try:
            audio = sr.AudioData(pcm.tobytes(), SR, 2)
            return reconhecedor.recognize_google(audio, language='pt-BR')
        except sr.UnknownValueError:
            return None
        except sr.RequestError as erro:
            print(f'Falha no serviço de voz (verifique a internet): {erro}')
            return None

    def gravar_frase(fluxo, limiar_fala, espera_max=None):
        """Espera uma fala e a grava até o silêncio. Retorna None se nada for dito no tempo dado."""
        gravador = GravadorFala(espera_max=espera_max)
        estado = 'continua'
        while estado == 'continua':
            bloco, _ = fluxo.read(BLOCO)
            x = bloco[:, 0]
            energia = float(np.sqrt(np.mean(x ** 2)))
            estado = gravador.processar(x.copy(), energia, limiar_fala)
        return gravador if gravador.fala_comecou else None

    print('Calibrando o ruído do ambiente por 1 segundo, fique em silêncio...')
    with sd.InputStream(samplerate=SR, channels=1, dtype='float32', blocksize=BLOCO) as fluxo:
        amostras = []
        for _ in range(int(1.0 / DURACAO_BLOCO)):
            bloco, _ = fluxo.read(BLOCO)
            amostras.append(float(np.sqrt(np.mean(bloco[:, 0] ** 2))))
        ruido = float(np.median(amostras))
        limiar_fala = float(os.environ.get('JARVIS_LIMIAR_FALA', max(0.03, ruido * 4)))
        print(f'Ruído={ruido:.4f} | limiar de fala={limiar_fala:.3f}')
        print('Pronto. Diga "Sogrinha" para ativar o Jarvis.')

        pendente = None  # ação proposta, aguardando "confirmar"
        ativa_ate = 0.0  # até este instante, a conversa continua sem precisar dizer Sogrinha
        while True:
            em_conversa = time.monotonic() < ativa_ate
            espera = JANELA_CONVERSA if em_conversa else None
            texto = transcrever(gravar_frase(fluxo, limiar_fala, espera_max=espera))
            if not texto:
                if em_conversa and time.monotonic() >= ativa_ate:
                    print('Fim da conversa. Diga "Sogrinha" para ativar de novo.')
                continue

            ativou, pergunta = separar_ativacao(texto)
            if not ativou:
                if not em_conversa:
                    continue
                pergunta = texto.strip()

            if not pergunta:
                print('Sogrinha ouvida. Pode perguntar.')
                texto = transcrever(gravar_frase(fluxo, limiar_fala, espera_max=15))
                pergunta = texto.strip() if texto else ''
                if not pergunta:
                    print('Não entendi. Diga "Sogrinha" de novo para ativar.')
                    continue

            print(f'Você disse: {pergunta}')
            if normalizar(pergunta).strip(' .!?') in PALAVRAS_ENCERRAR:
                ativa_ate = 0.0
                falar('Até logo.')
                print('Diga "Sogrinha" para ativar de novo.')
                continue
            quer_confirmar = normalizar(pergunta).strip().startswith('confirmar')
            try:
                if pendente and quer_confirmar:
                    resposta = conversar(pendente, historico, confirmado=True)
                    pergunta = f'confirmar: {pendente}'
                else:
                    resposta = conversar(pergunta, historico)
            except Exception as erro:  # ponte fora do ar ou Claude Code com erro
                print(f'Não consegui falar com a ponte: {erro}')
                pendente = None
                continue
            pendente = None

            if resposta.startswith('PROPOSTA:'):
                # Ação que altera arquivos: só executa depois de "confirmar".
                pendente = resposta[len('PROPOSTA:'):].strip()
                resposta = f'Posso fazer isso: {pendente}. Diga Sogrinha, confirmar para executar.'

            print(f'Jarvis: {resposta}')
            historico.append({'quem': 'usuario', 'texto': pergunta})
            historico.append({'quem': 'jarvis', 'texto': resposta})
            historico = historico[-12:]
            falar(resposta)
            # Descarta o que o microfone captou da própria resposta, para não ser tratado como pergunta.
            time.sleep(0.8)
            while fluxo.read_available >= BLOCO:
                fluxo.read(BLOCO)
            ativa_ate = time.monotonic() + JANELA_CONVERSA
            print(f'Pode continuar sem dizer Sogrinha. Fico atento por {int(JANELA_CONVERSA)} segundos.')


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('\nEscuta encerrada.')
