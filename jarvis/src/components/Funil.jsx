import { ETAPAS, LEADS_NOVOS, NEGOCIOS, REUNIOES } from '../data/crm.js'

export default function Funil() {
  const porEtapa = ETAPAS.map((etapa) => {
    const itens = NEGOCIOS.filter((n) => n.etapa === etapa)
    return {
      etapa,
      quantidade: itens.length,
      valor: itens.reduce((soma, n) => soma + n.valor, 0),
    }
  })
  const maior = Math.max(...porEtapa.map((e) => e.quantidade), 1)

  return (
    <article className="card">
      <h2 className="titulo-card">Funil do CRM</h2>

      <div className="indicadores-funil">
        <div className="mini-indicador">
          <span>Leads novos</span>
          <strong>{LEADS_NOVOS.length}</strong>
          <small>últimos 7 dias</small>
        </div>
        <div className="mini-indicador">
          <span>Reuniões marcadas</span>
          <strong>{REUNIOES.length}</strong>
          <small>próximos dias</small>
        </div>
      </div>

      <h3 className="subtitulo">Negócios por etapa</h3>
      <ul className="barras">
        {porEtapa.map((e) => (
          <li key={e.etapa}>
            <div className="barra-topo">
              <span>{e.etapa}</span>
              <span className="mono">
                {e.quantidade} · {e.valor.toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="barra-trilha" role="presentation">
              <div
                className="barra-preenchida"
                style={{ width: `${(e.quantidade / maior) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </article>
  )
}
