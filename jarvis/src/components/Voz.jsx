import { useVoz } from '../hooks/useVoz.js'

const TEXTO_BOTAO = {
  parado: 'Falar com o Jarvis',
  ouvindo: 'Ouvindo...',
  pensando: 'Pensando...',
  falando: 'Falando...',
}

export default function Voz({ aoOuvir, ultima, estado }) {
  const { ouvindo, suportado, alternar } = useVoz(aoOuvir)
  const ocupado = estado === 'pensando' || estado === 'falando'
  const rotulo = ouvindo ? TEXTO_BOTAO.ouvindo : TEXTO_BOTAO[estado] ?? TEXTO_BOTAO.parado

  return (
    <div className="voz">
      <button
        type="button"
        className={ouvindo ? 'voz-botao ouvindo' : 'voz-botao'}
        aria-pressed={ouvindo}
        disabled={!suportado || ocupado}
        onClick={alternar}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
        {rotulo}
      </button>

      {!suportado && <p className="voz-aviso">Reconhecimento de voz funciona no Chrome e no Edge.</p>}

      {ultima && (
        <div className="voz-ultima" aria-live="polite">
          <small>Você disse</small>
          <p>{ultima.ouvi}</p>
          <small>Jarvis</small>
          <p>{ultima.respondi}</p>
          {ultima.aviso && <p className="aviso-erro">{ultima.aviso}</p>}
        </div>
      )}
    </div>
  )
}
