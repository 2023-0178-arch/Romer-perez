// Barra proporcional: cuánto del total es capital y cuánto es interés.
export default function BreakdownBar({ aportado, interes, etiquetaAportado, etiquetaInteres, formato }) {
  const total = aportado + Math.max(interes, 0);
  const pctInteres = total > 0 ? (Math.max(interes, 0) / total) * 100 : 0;
  const pctCapital = 100 - pctInteres;

  return (
    <div className="breakdown">
      <div
        className="bar"
        role="img"
        aria-label={`${etiquetaAportado} ${pctCapital.toFixed(0)} %, ${etiquetaInteres} ${pctInteres.toFixed(0)} %`}
      >
        <span className="bar-capital" style={{ width: `${pctCapital}%` }} />
        <span className="bar-interes" style={{ width: `${pctInteres}%` }} />
      </div>
      <ul className="legend">
        <li>
          <i className="dot capital" /> {etiquetaAportado}
          <b>{formato(aportado)}</b>
        </li>
        <li>
          <i className="dot interes" /> {etiquetaInteres}
          <b>{formato(interes)}</b>
        </li>
      </ul>
    </div>
  );
}
