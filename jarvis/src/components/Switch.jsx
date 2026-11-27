export default function Switch({ ligado, onChange, rotulo }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      className={ligado ? 'switch ligado' : 'switch'}
      onClick={() => onChange(!ligado)}
    >
      <span />
    </button>
  )
}
