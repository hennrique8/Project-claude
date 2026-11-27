import { NEGOCIOS } from '../data/crm.js'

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
            {NEGOCIOS.map((c) => (
              <tr key={c.nome}>
                <td>{c.nome}</td>
                <td className="secundario">{c.empresa}</td>
                <td>{c.etapa}</td>
                <td className="alinha-direita mono">{c.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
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
