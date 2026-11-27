import CardRedes from '../components/CardRedes.jsx'
import Funil from '../components/Funil.jsx'
import SuasSkills from '../components/SuasSkills.jsx'

export default function Painel({ comando }) {
  return (
    <section className="pagina" aria-labelledby="titulo-painel">
      <header className="cabecalho">
        <p className="eyebrow">Visão geral · dados de exemplo</p>
        <h1 id="titulo-painel">Painel</h1>
      </header>

      <div className="painel-grade">
        <CardRedes />
        <Funil />
      </div>

      <SuasSkills comando={comando} />
    </section>
  )
}
