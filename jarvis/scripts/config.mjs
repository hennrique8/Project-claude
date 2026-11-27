import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const PORTA = 5180
export const URL_APP = `http://127.0.0.1:${PORTA}`
export const PORTA_PONTE = 5181
export const URL_PONTE = `http://127.0.0.1:${PORTA_PONTE}`
export const PASTA_RUN = join(RAIZ, '.run')
export const PID_FILE = join(PASTA_RUN, 'vite.pid')
export const LOG_FILE = join(PASTA_RUN, 'vite.log')
export const PID_PONTE = join(PASTA_RUN, 'ponte.pid')
export const LOG_PONTE = join(PASTA_RUN, 'ponte.log')

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function respondeHttp(url = URL_APP) {
  try {
    const resposta = await fetch(url)
    return resposta.ok
  } catch {
    return false
  }
}

export function processoVivo(pid) {
  if (!pid) return false
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

export function lerPid(arquivo = PID_FILE) {
  try {
    return Number(readFileSync(arquivo, 'utf8'))
  } catch {
    return 0
  }
}
