// Ponte local: liga o app ao Claude Code (conversa) e às vozes (ElevenLabs e Kokoro).
// Escuta só em 127.0.0.1 e aceita pedidos apenas do app local.

import { createServer } from 'node:http'
import { conversarComClaude, statusClaude } from './claude.js'
import { falarElevenLabs, falarKokoro, listarVozesElevenLabs, statusKokoro, VOZES_KOKORO } from './vozes.js'
import { lerChave } from './chaves.js'

const PORTA = Number(process.env.JARVIS_PONTE_PORTA || 5181)
const PORTA_APP = Number(process.env.JARVIS_APP_PORTA || 5180)
const ORIGENS_APP = [`http://127.0.0.1:${PORTA_APP}`, `http://localhost:${PORTA_APP}`]
const HOSTS_PONTE = [`127.0.0.1:${PORTA}`, `localhost:${PORTA}`]

const VOZES_KOKORO_IDS = VOZES_KOKORO.map((v) => v.id)

function enviarJson(res, status, corpo) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(corpo))
}

function enviarAudio(res, tipo, buffer) {
  res.statusCode = 200
  res.setHeader('Content-Type', tipo)
  res.setHeader('Cache-Control', 'no-store')
  res.end(buffer)
}

function lerCorpo(req, limite = 65536) {
  return new Promise((resolve, reject) => {
    let corpo = ''
    req.on('data', (parte) => {
      corpo += parte
      if (corpo.length > limite) {
        req.destroy()
        reject(new Error('Pedido grande demais'))
      }
    })
    req.on('end', () => {
      try {
        resolve(corpo ? JSON.parse(corpo) : {})
      } catch {
        reject(new Error('JSON inválido'))
      }
    })
    req.on('error', reject)
  })
}

function textoValido(texto, maximo) {
  if (typeof texto !== 'string') throw new Error('Texto obrigatório')
  const limpo = texto.trim()
  if (!limpo || limpo.length > maximo) throw new Error(`O texto deve ter de 1 a ${maximo} caracteres`)
  return limpo
}

const servidor = createServer(async (req, res) => {
  if (!HOSTS_PONTE.includes(req.headers.host)) return enviarJson(res, 403, { ok: false, erro: 'Host não permitido' })

  const origem = req.headers.origin
  if (origem && !ORIGENS_APP.includes(origem)) return enviarJson(res, 403, { ok: false, erro: 'Origem não permitida' })
  if (origem) {
    res.setHeader('Access-Control-Allow-Origin', origem)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    return res.end()
  }

  const caminho = req.url.split('?')[0]

  try {
    if (req.method === 'GET' && caminho === '/api/ponte/status') {
      return enviarJson(res, 200, {
        ok: true,
        claude: statusClaude(),
        elevenlabs: { conectado: Boolean(lerChave('elevenlabs')) },
        kokoro: statusKokoro(),
      })
    }

    if (req.method === 'POST' && caminho === '/api/conversar') {
      const { texto, historico, confirmado } = await lerCorpo(req)
      const resposta = await conversarComClaude(textoValido(texto, 2000), historico, confirmado === true)
      return enviarJson(res, 200, { ok: true, resposta })
    }

    if (req.method === 'GET' && caminho === '/api/voz/elevenlabs/vozes') {
      return enviarJson(res, 200, { ok: true, vozes: await listarVozesElevenLabs() })
    }

    if (req.method === 'POST' && caminho === '/api/voz/elevenlabs') {
      const { texto, voz } = await lerCorpo(req)
      if (typeof voz !== 'string' || !voz) throw new Error('Escolha uma voz da ElevenLabs')
      const audio = await falarElevenLabs(textoValido(texto, 1000), voz)
      return enviarAudio(res, 'audio/mpeg', audio)
    }

    if (req.method === 'GET' && caminho === '/api/voz/kokoro/vozes') {
      return enviarJson(res, 200, { ok: true, vozes: VOZES_KOKORO })
    }

    if (req.method === 'POST' && caminho === '/api/voz/kokoro') {
      const { texto, voz } = await lerCorpo(req)
      if (!VOZES_KOKORO_IDS.includes(voz)) throw new Error('Voz Kokoro desconhecida')
      const audio = await falarKokoro(textoValido(texto, 1000), voz)
      return enviarAudio(res, 'audio/wav', audio)
    }

    return enviarJson(res, 404, { ok: false, erro: 'Rota não existe' })
  } catch (erro) {
    return enviarJson(res, 500, { ok: false, erro: erro.message })
  }
})

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`Ponte do Jarvis no ar em http://127.0.0.1:${PORTA}`)
})
