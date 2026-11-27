import { existsSync, unlinkSync } from 'node:fs'
import { PID_FILE, PID_PONTE, lerPid, processoVivo, sleep } from './config.mjs'

async function encerrar(nome, arquivo) {
  const pid = lerPid(arquivo)

  if (!processoVivo(pid)) {
    if (existsSync(arquivo)) unlinkSync(arquivo)
    console.log(`${nome}: não estava rodando.`)
    return
  }

  try {
    process.kill(-pid, 'SIGTERM')
  } catch {
    process.kill(pid, 'SIGTERM')
  }

  for (let i = 0; i < 20 && processoVivo(pid); i++) await sleep(150)

  if (processoVivo(pid)) {
    try {
      process.kill(-pid, 'SIGKILL')
    } catch {
      process.kill(pid, 'SIGKILL')
    }
  }

  if (existsSync(arquivo)) unlinkSync(arquivo)
  console.log(`${nome}: parado (pid ${pid}).`)
}

async function main() {
  await encerrar('app', PID_FILE)
  await encerrar('ponte', PID_PONTE)
}

main()
