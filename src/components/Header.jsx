export default function Header({ moneda, onMonedaChange, tema, onTemaChange }) {
  return (
    <header className="header">
      <div className="header-inner">
        <a className="brand" href="#" aria-label="ClaroFin, inicio">
          <span className="brand-mark" aria-hidden="true">◆</span>
          <span>
            Claro<b>Fin</b>
          </span>
        </a>
        <div className="header-tools">
          <div className="segmented" role="group" aria-label="Moneda">
            {['DOP', 'USD'].map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={moneda === m}
                className={moneda === m ? 'seg active' : 'seg'}
                onClick={() => onMonedaChange(m)}
              >
                {m === 'DOP' ? 'RD$' : 'US$'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onTemaChange(tema === 'oscuro' ? 'claro' : 'oscuro')}
            aria-label={tema === 'oscuro' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          >
            {tema === 'oscuro' ? '☀' : '☾'}
          </button>
        </div>
      </div>
    </header>
  );
}
