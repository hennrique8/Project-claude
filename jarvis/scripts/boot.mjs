import { spawn } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, openSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  LOG_FILE,
  PASTA_RUN,
  PID_FILE,
  PORTA,
  RAIZ,
  URL_APP,
  lerPid,
  processoVivo,
  respondeHttp,
  sleep,
} from './config.mjs'

const VITE = join(RAIZ, 'node_modules', 'vite', 'bin', 'vite.js')

async function main() {
  if (!existsSync(VITE)) {
    console.error('FALHA: dependências não instaladas. Rode: npm install')
    process.exit(1)
  }

  const pidAnterior = lerPid()
  if (processoVivo(pidAnterior) && (await respondeHttp())) {
    console.log(`Jarvis já está rodando em ${URL_APP} (pid ${pidAnterior}).`)
    return
  }
  if (existsSync(PID_FILE)) unlinkSync(PID_FILE)

  mkdirSync(PASTA_RUN, { recursive: true })
  const log = openSync(LOG_FILE, 'w')
  const filho = spawn(
    process.execPath,
    [VITE, '--host', '127.0.0.1', '--port', String(PORTA), '--strictPort'],
    { cwd: RAIZ, detached: true, stdio: ['ignore', log, log] },
  )
  filho.unref()
  closeSync(log)
  writeFileSync(PID_FILE, String(filho.pid))

  const limite = Date.now() + 20000
  while (Date.now() < limite) {
    if (!processoVivo(filho.pid)) break
    if (await respondeHttp()) {
      console.log(`Jarvis no ar em ${URL_APP} (pid ${filho.pid}).`)
      return
    }
    await sleep(300)
  }

  console.error(`FALHA: o servidor não subiu. Veja o log em ${LOG_FILE}`)
  process.exit(1)
}

main()
