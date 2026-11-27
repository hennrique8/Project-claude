import react from '@vitejs/plugin-react'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { removerChave, salvarChave, statusConexoes } from './server/chaves.js'

const SKILLS_PATH = fileURLToPath(new URL('./src/data/skills-locais.json', import.meta.url))
const LIMITE_MS = 240000

function lerSkills() {
  try {
    return JSON.parse(readFileSync(SKILLS_PATH, 'utf8'))
  } catch {
    return []
  }
}

// Endpoint local usado pelo botão Rodar. Só aceita skills da lista gerada por npm run skills.
function apiRodarSkill() {
  return {
    name: 'jarvis-rodar-skill',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/rodar', (req, res) => {
        let respondeu = false
        const responder = (status, corpo) => {
          if (respondeu) return
          respondeu = true
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(corpo))
        }

        if (req.method !== 'POST') return responder(405, { ok: false, erro: 'Use POST' })

        let corpo = ''
        req.on('data', (parte) => {
          corpo += parte
          if (corpo.length > 10000) req.destroy()
        })
        req.on('end', () => {
          let nome
          try {
            nome = JSON.parse(corpo).nome
          } catch {
            return responder(400, { ok: false, erro: 'Requisição inválida' })
          }
          if (!lerSkills().some((s) => s.nome === nome)) {
            return responder(400, { ok: false, erro: `Skill desconhecida: ${nome}` })
          }

          const bin = process.env.JARVIS_CLAUDE_BIN || 'claude'
          const filho = spawn(bin, ['-p', `/${nome}`], {
            cwd: process.cwd(),
            stdio: ['ignore', 'pipe', 'pipe'],
          })
          let saida = ''
          filho.stdout.on('data', (d) => (saida += d))
          filho.stderr.on('data', (d) => (saida += d))

          const timer = setTimeout(() => filho.kill(), LIMITE_MS)
          filho.on('error', (erro) => {
            clearTimeout(timer)
            responder(500, { ok: false, erro: `Não consegui executar "${bin}": ${erro.message}` })
          })
          filho.on('close', (codigo) => {
            clearTimeout(timer)
            responder(200, { ok: codigo === 0, codigo, saida: saida.slice(-20000) })
          })
        })
      })
    },
  }
}

// Conexões: lê o status e salva ou remove chaves em ~/.jarvis. Aceita só chamadas locais.
function apiConexoes() {
  return {
    name: 'jarvis-conexoes',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/conexoes', (req, res) => {
        const enviar = (status, corpo) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(corpo))
        }

        const porta = server.config.server.port
        const hostsLocais = [`127.0.0.1:${porta}`, `localhost:${porta}`]
        if (!hostsLocais.includes(req.headers.host)) {
          return enviar(403, { ok: false, erro: 'Host não permitido' })
        }
        const origem = req.headers.origin
        if (origem && !hostsLocais.some((h) => origem === `http://${h}`)) {
          return enviar(403, { ok: false, erro: 'Origem não permitida' })
        }

        if (req.method === 'GET') return enviar(200, { ok: true, ...statusConexoes() })
        if (req.method !== 'POST') return enviar(405, { ok: false, erro: 'Use GET ou POST' })

        let corpo = ''
        req.on('data', (parte) => {
          corpo += parte
          if (corpo.length > 4096) req.destroy()
        })
        req.on('end', () => {
          let dados
          try {
            dados = JSON.parse(corpo)
          } catch {
            return enviar(400, { ok: false, erro: 'Requisição inválida' })
          }
          try {
            if (dados.acao === 'remover') removerChave(dados.servico)
            else salvarChave(dados.servico, dados.chave)
            enviar(200, { ok: true, ...statusConexoes() })
          } catch (erro) {
            enviar(400, { ok: false, erro: erro.message })
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiRodarSkill(), apiConexoes()],
})
