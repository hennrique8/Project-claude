import { useEffect, useState } from 'react'

// Só preferências de voz vão para o navegador. Chaves ficam em ~/.jarvis.
const CHAVE_STORAGE = 'jarvis.voz'
const PADRAO = { motor: 'navegador', vozNavegador: '', vozElevenlabs: '', vozKokoro: 'pf_dora' }

function carregar() {
  try {
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE_STORAGE) ?? '{}') }
  } catch {
    return PADRAO
  }
}

export function useConfigVoz() {
  const [config, setConfig] = useState(carregar)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(config))
    } catch {
      // Sem localStorage: a escolha vale só nesta sessão.
    }
  }, [config])

  return [config, setConfig]
}
