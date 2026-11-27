import { useEffect, useState } from 'react'
import { ACESSO_PADRAO } from '../data/acesso.js'

const CHAVE_STORAGE = 'jarvis.acesso'

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE) ?? 'null')
    if (!salvo) return ACESSO_PADRAO
    return {
      mcp: { ...ACESSO_PADRAO.mcp, ...salvo.mcp },
      skills: { ...ACESSO_PADRAO.skills, ...salvo.skills },
    }
  } catch {
    return ACESSO_PADRAO
  }
}

export function useAcesso() {
  const [acesso, setAcesso] = useState(carregar)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(acesso))
    } catch {
      // Sem localStorage (modo privado, por exemplo): a configuração vale só nesta sessão.
    }
  }, [acesso])

  return [acesso, setAcesso]
}
