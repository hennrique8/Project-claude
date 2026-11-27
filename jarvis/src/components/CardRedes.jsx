import { REDES } from '../data/redes.js'

function Linha({ rede }) {
  const sobe = rede.variacao >= 0
  return (
    <li className="rede-linha">
      <span>{rede.nome}</span>
      <span className="rede-valor">
        {rede.total.toLocaleString('pt-BR')}
        <small className={sobe ? 'sobe' : 'desce'}>
          {sobe ? '+' : ''}
          {rede.variacao}
        </small>
      </span>
    </li>
  )
}

export default function CardRedes() {
  const seguidores = REDES.filter((r) => r.tipo === 'seguidores')
  const inscritos = REDES.filter((r) => r.tipo === 'inscritos')
  const total = REDES.reduce((soma, r) => soma + r.total, 0)

  return (
    <article className="card">
      <div className="cabecalho-card">
        <h2 className="titulo-card">Seguidores e inscritos</h2>
        <span className="mono secundario">{total.toLocaleString('pt-BR')} no total</span>
      </div>
      <div className="grade-redes">
        <div>
          <h3 className="subtitulo">Seguidores</h3>
          <ul className="lista-redes">
            {seguidores.map((r) => (
              <Linha key={r.id} rede={r} />
            ))}
          </ul>
        </div>
        <div>
          <h3 className="subtitulo">Inscritos</h3>
          <ul className="lista-redes">
            {inscritos.map((r) => (
              <Linha key={r.id} rede={r} />
            ))}
          </ul>
        </div>
      </div>
      <p className="nota">Variação dos últimos 7 dias. Dados de exemplo.</p>
    </article>
  )
}
