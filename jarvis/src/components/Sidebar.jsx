import { useEffect, useState } from 'react'

const ICONES = {
  inicio: 'M12 3v4M12 17v4M3 12h4M17 12h4',
  painel: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  crm: 'M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0',
  configuracoes: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 12h2M18 12h2M12 4v2M12 18v2',
}

function Relogio() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <time className="relogio" dateTime={agora.toISOString()}>
      {agora.toLocaleTimeString('pt-BR')}
    </time>
  )
}

export default function Sidebar({ paginas, ativa, onSelecionar, rodape }) {
  return (
    <aside className="sidebar">
      <div className="marca">
        <span className="marca-orbe" aria-hidden="true" />
        <div>
          <strong>JARVIS</strong>
          <span>console v1.0</span>
        </div>
      </div>

      <nav aria-label="Menu principal">
        <ul>
          {paginas.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={p.id === ativa ? 'item ativo' : 'item'}
                aria-current={p.id === ativa ? 'page' : undefined}
                onClick={() => onSelecionar(p.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={ICONES[p.id]} />
                </svg>
                {p.nome}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {rodape}

      <div className="status-rodape">
        <span className="ponto" aria-hidden="true" />
        <div>
          <span>Sistema online</span>
          <Relogio />
        </div>
      </div>
    </aside>
  )
}
