const CONTATOS = [
  { nome: 'Helena Duarte', empresa: 'Atlas Logística', etapa: 'Proposta', valor: 'R$ 48.000', status: 'quente' },
  { nome: 'Bruno Carvalho', empresa: 'Norte Saúde', etapa: 'Negociação', valor: 'R$ 126.000', status: 'quente' },
  { nome: 'Camila Ferraz', empresa: 'Veloz Motors', etapa: 'Qualificação', valor: 'R$ 22.500', status: 'morno' },
  { nome: 'Rafael Lima', empresa: 'Build & Co', etapa: 'Contato inicial', valor: 'R$ 9.800', status: 'frio' },
  { nome: 'Juliana Prado', empresa: 'Aurora Educação', etapa: 'Fechado', valor: 'R$ 73.000', status: 'ganho' },
]

export default function CRM() {
  return (
    <section className="pagina" aria-labelledby="titulo-crm">
      <header className="cabecalho">
        <p className="eyebrow">Relacionamento · dados de exemplo</p>
        <h1 id="titulo-crm">CRM</h1>
      </header>

      <div className="card tabela-wrapper">
        <table className="tabela">
          <caption className="sr-only">Oportunidades em andamento</caption>
          <thead>
            <tr>
              <th scope="col">Contato</th>
              <th scope="col">Empresa</th>
              <th scope="col">Etapa</th>
              <th scope="col" className="alinha-direita">Valor</th>
              <th scope="col">Temperatura</th>
            </tr>
          </thead>
          <tbody>
            {CONTATOS.map((c) => (
              <tr key={c.nome}>
                <td>{c.nome}</td>
                <td className="secundario">{c.empresa}</td>
                <td>{c.etapa}</td>
                <td className="alinha-direita mono">{c.valor}</td>
                <td>
                  <span className={`pilula pilula-${c.status}`}>{c.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
