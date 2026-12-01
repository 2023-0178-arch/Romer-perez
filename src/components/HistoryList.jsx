import { formatoMoneda } from '../utils/finance.js';
import { MODOS } from './ModeSelector.jsx';

const nombreModo = (valor) => MODOS.find((m) => m.valor === valor)?.titulo ?? valor;

export default function HistoryList({ historial, onCargar, onBorrar }) {
  if (historial.length === 0) return null;

  return (
    <section className="card history">
      <div className="result-head">
        <h2 className="card-title">Simulaciones recientes</h2>
        <button type="button" className="btn small ghost" onClick={onBorrar}>Borrar todo</button>
      </div>
      <ul>
        {historial.map((item) => (
          <li key={item.id}>
            <button type="button" className="history-item" onClick={() => onCargar(item)}>
              <span className="history-mode">{nombreModo(item.modo)}</span>
              <span className="history-data">
                {formatoMoneda(Number(item.datos.capital), item.moneda)} · {item.datos.tasa} % ·{' '}
                {item.datos.plazo} {item.datos.unidad === 'anios' ? 'años' : 'meses'}
              </span>
              <strong>{formatoMoneda(item.valor, item.moneda)}</strong>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
