import { existsSync, unlinkSync } from 'node:fs'
import { PID_FILE, lerPid, processoVivo, sleep } from './config.mjs'

async function main() {
  const pid = lerPid()

  if (!processoVivo(pid)) {
    if (existsSync(PID_FILE)) unlinkSync(PID_FILE)
    console.log('Jarvis não estava rodando.')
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

  if (existsSync(PID_FILE)) unlinkSync(PID_FILE)
  console.log(`Jarvis parado (pid ${pid}).`)
}

main()
