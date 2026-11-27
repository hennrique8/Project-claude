import { spawn } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, openSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  LOG_FILE,
  LOG_PONTE,
  PASTA_RUN,
  PID_FILE,
  PID_PONTE,
  PORTA,
  RAIZ,
  URL_APP,
  URL_PONTE,
  lerPid,
  processoVivo,
  respondeHttp,
  sleep,
} from './config.mjs'

const VITE = join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js')
const PONTE = join(RAIZ, 'server', 'ponte.js')

const PROCESSOS = [
  {
    nome: 'app',
    pidFile: PID_FILE,
    logFile: LOG_FILE,
    comando: process.execPath,
    args: [VITE, '--host', '127.0.0.1', '--port', String(PORTA), '--strictPort'],
    url: URL_APP,
    pronto: () => respondeHttp(URL_APP),
    descricao: URL_APP,
  },
  {
    nome: 'ponte',
    pidFile: PID_PONTE,
    logFile: LOG_PONTE,
    comando: process.execPath,
    args: [PONTE],
    url: `${URL_PONTE}/api/ponte/status`,
    pronto: () => respondeHttp(`${URL_PONTE}/api/ponte/status`),
    descricao: URL_PONTE,
  },
]

async function subir(processo) {
  const pidAnterior = lerPid(processo.pidFile)
  if (processoVivo(pidAnterior) && (await processo.pronto())) {
    console.log(`${processo.nome}: já está rodando em ${processo.descricao} (pid ${pidAnterior}).`)
    return true
  }
  if (existsSync(processo.pidFile)) unlinkSync(processo.pidFile)

  mkdirSync(PASTA_RUN, { recursive: true })
  const log = openSync(processo.logFile, 'w')
  const filho = spawn(processo.comando, processo.args, {
    cwd: RAIZ,
    detached: true,
    stdio: ['ignore', log, log],
  })
  filho.unref()
  closeSync(log)
  writeFileSync(processo.pidFile, String(filho.pid))

  const limite = Date.now() + 20000
  while (Date.now() < limite) {
    if (!processoVivo(filho.pid)) break
    if (await processo.pronto()) {
      console.log(`${processo.nome}: no ar em ${processo.descricao} (pid ${filho.pid}).`)
      return true
    }
    await sleep(300)
  }

  console.error(`FALHA: ${processo.nome} não subiu. Veja o log em ${processo.logFile}`)
  return false
}

async function main() {
  if (!existsSync(VITE)) {
    console.error('FALHA: dependências não instaladas. Rode: npm install')
    process.exit(1)
  }

  let tudoOk = true
  for (const processo of PROCESSOS) {
    if (!(await subir(processo))) tudoOk = false
  }
  process.exit(tudoOk ? 0 : 1)
}

main()
