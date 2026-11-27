const KPIS = [
  { rotulo: 'Receita do mês', valor: 'R$ 184 mil', variacao: '+12%' },
  { rotulo: 'Novos clientes', valor: '38', variacao: '+5' },
  { rotulo: 'Taxa de conversão', valor: '24%', variacao: '+3 pp' },
  { rotulo: 'Ticket médio', valor: 'R$ 4.820', variacao: '-2%', queda: true },
]

const CANAIS = [
  { nome: 'Indicação', pct: 42 },
  { nome: 'Site', pct: 29 },
  { nome: 'Outbound', pct: 18 },
  { nome: 'Parcerias', pct: 11 },
]

export default function Painel() {
  return (
    <section className="pagina" aria-labelledby="titulo-painel">
      <header className="cabecalho">
        <p className="eyebrow">Métricas · dados de exemplo</p>
        <h1 id="titulo-painel">Painel</h1>
      </header>

      <div className="grade-kpi">
        {KPIS.map((k) => (
          <article key={k.rotulo} className="painel card">
            <span className="kpi-rotulo">{k.rotulo}</span>
            <strong className="kpi-valor">{k.valor}</strong>
            <span className={k.queda ? 'kpi-var queda' : 'kpi-var'}>{k.variacao}</span>
          </article>
        ))}
      </div>

      <article className="painel card">
        <h2 className="titulo-card">Origem dos leads</h2>
        <ul className="barras">
          {CANAIS.map((c) => (
            <li key={c.nome}>
              <div className="barra-topo">
                <span>{c.nome}</span>
                <span className="mono">{c.pct}%</span>
              </div>
              <div className="barra-trilha" role="presentation">
                <div className="barra-preenchida" style={{ width: `${c.pct}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </article>
    </section>
  )
}
