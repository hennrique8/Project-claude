// Fala o texto com o motor escolhido em Configurações > Voz.
// Se o motor escolhido falhar, cai para a voz do navegador e devolve o motivo.

import { audioDoMotor } from './ponte.js'

export const MOTORES = [
  {
    id: 'navegador',
    nome: 'Voz do navegador',
    descricao: 'Vozes instaladas no seu sistema. Sem custo e sem download.',
  },
  {
    id: 'elevenlabs',
    nome: 'ElevenLabs',
    descricao: 'Vozes naturais na nuvem. Precisa da chave em Configurações > Conexões.',
  },
  {
    id: 'kokoro',
    nome: 'Kokoro',
    descricao: 'Modelo local, roda no seu computador. Precisa de Python com kokoro instalado.',
  },
]

export function vozesDoNavegador() {
  if (!('speechSynthesis' in window)) return []
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('pt'))
}

export function falarNavegador(texto, nomeVoz) {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) return reject(new Error('Este navegador não tem voz'))
    const fala = new SpeechSynthesisUtterance(texto)
    fala.lang = 'pt-BR'
    const voz = window.speechSynthesis.getVoices().find((v) => v.name === nomeVoz)
    if (voz) fala.voice = voz
    fala.onend = () => resolve()
    fala.onerror = () => resolve()
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(fala)
  })
}

function tocarAudio(url) {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url)
    audio.onended = () => {
      URL.revokeObjectURL(url)
      resolve()
    }
    audio.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Não consegui tocar o áudio'))
    }
    audio.play().catch(reject)
  })
}

export async function falar(texto, config) {
  if (config.motor === 'navegador') return falarNavegador(texto, config.vozNavegador)
  const voz = config.motor === 'elevenlabs' ? config.vozElevenlabs : config.vozKokoro
  const url = await audioDoMotor(config.motor, texto, voz)
  return tocarAudio(url)
}

// Retorna null se falou com o motor escolhido, ou o motivo da queda para a voz do navegador.
export async function falarComFallback(texto, config) {
  try {
    await falar(texto, config)
    return null
  } catch (erro) {
    await falarNavegador(texto, config.vozNavegador).catch(() => {})
    return erro.message
  }
}
