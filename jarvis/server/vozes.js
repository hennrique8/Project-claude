// Vozes geradas no servidor: ElevenLabs (nuvem, com chave) e Kokoro (local, via Python).

import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { lerChave } from './chaves.js'

const KOKORO_PY = fileURLToPath(new URL('./kokoro_pt.py', import.meta.url))
const PYTHON = () => process.env.JARVIS_PYTHON || 'python3'

export const VOZES_KOKORO = [
  { id: 'pf_dora', nome: 'Dora (feminina)' },
  { id: 'pm_alex', nome: 'Alex (masculina)' },
  { id: 'pm_santa', nome: 'Santa (masculina)' },
]

const ELEVEN = 'https://api.elevenlabs.io/v1'

function chaveElevenLabs() {
  const chave = lerChave('elevenlabs')
  if (!chave) throw new Error('ElevenLabs não conectada. Adicione a chave em Configurações > Conexões.')
  return chave
}

export async function listarVozesElevenLabs() {
  const resposta = await fetch(`${ELEVEN}/voices`, { headers: { 'xi-api-key': chaveElevenLabs() } })
  if (!resposta.ok) throw new Error(`ElevenLabs respondeu ${resposta.status}`)
  const dados = await resposta.json()
  return dados.voices.map((v) => ({ id: v.voice_id, nome: v.name }))
}

export async function falarElevenLabs(texto, vozId) {
  const resposta = await fetch(
    `${ELEVEN}/text-to-speech/${encodeURIComponent(vozId)}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': chaveElevenLabs(),
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({ text: texto, model_id: 'eleven_multilingual_v2' }),
    },
  )
  if (!resposta.ok) throw new Error(`ElevenLabs respondeu ${resposta.status}`)
  return Buffer.from(await resposta.arrayBuffer())
}

export function statusKokoro() {
  const r = spawnSync(PYTHON(), ['-c', 'import kokoro, soundfile'], { encoding: 'utf8' })
  if (r.error) return { ok: false, detalhe: `Python não encontrado (${PYTHON()})` }
  if (r.status !== 0) {
    const ultima = (r.stderr || '').trim().split('\n').pop()
    return { ok: false, detalhe: `Kokoro não instalado. Rode: pip install kokoro soundfile, e instale espeak-ng (${ultima})` }
  }
  return { ok: true, detalhe: 'bibliotecas instaladas (o modelo baixa na primeira fala)' }
}

export function falarKokoro(texto, voz) {
  return new Promise((resolve, reject) => {
    const filho = spawn(PYTHON(), [KOKORO_PY], { stdio: ['pipe', 'pipe', 'pipe'] })
    const saida = []
    let erro = ''
    filho.stdout.on('data', (d) => saida.push(d))
    filho.stderr.on('data', (d) => (erro += d))

    const timer = setTimeout(() => filho.kill(), 120000)
    filho.on('error', () => {
      clearTimeout(timer)
      reject(new Error(`Python não encontrado (${PYTHON()})`))
    })
    filho.on('close', (codigo) => {
      clearTimeout(timer)
      if (codigo === 0) return resolve(Buffer.concat(saida))
      if (erro.includes('kokoro_nao_instalado')) {
        return reject(new Error('Kokoro não instalado. Rode: pip install kokoro soundfile, e instale espeak-ng'))
      }
      reject(new Error(erro.trim().split('\n').pop() || `Kokoro saiu com código ${codigo}`))
    })

    filho.stdin.end(JSON.stringify({ texto, voz }))
  })
}
