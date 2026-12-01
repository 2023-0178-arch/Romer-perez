import { useState } from 'react';
import { formatoMoneda } from '../utils/finance.js';
import BreakdownBar from './BreakdownBar.jsx';
import ScheduleTable from './ScheduleTable.jsx';

const formatearDetalle = (item, moneda) => {
  if (item.tipo === 'porcentaje') return `${item.valor.toFixed(2)} %`;
  if (item.tipo === 'numero') return item.valor.toLocaleString('es-DO');
  if (item.tipo === 'factor') return item.valor.toFixed(3);
  return formatoMoneda(item.valor, moneda);
};

export default function ResultPanel({ resultado, modo, moneda }) {
  const [copiado, setCopiado] = useState(false);
  const [verTabla, setVerTabla] = useState(false);

  if (!resultado) {
    return (
      <section className="card result empty" aria-live="polite">
        <div className="empty-art" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h2>Aquí verás tu resultado</h2>
        <p>Completa los datos y pulsa <b>Calcular</b>.</p>
      </section>
    );
  }

  const fm = (v) => formatoMoneda(v, moneda);
  const etiquetaAportado = modo === 'prestamo' ? 'Capital prestado' : modo === 'ahorro' ? 'Total depositado' : 'Capital';
  const etiquetaInteres = modo === 'prestamo' ? 'Intereses pagados' : 'Intereses ganados';

  const copiar = async () => {
    const texto = [
      `ClaroFin · ${resultado.principal.etiqueta}: ${fm(resultado.principal.valor)}`,
      `Monto total: ${fm(resultado.total)}`,
      `${etiquetaInteres}: ${fm(resultado.interes)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <section className="card result" aria-live="polite">
      <div className="result-head">
        <h2 className="card-title">Tu resultado</h2>
        <button type="button" className="btn small ghost" onClick={copiar}>
          {copiado ? '✓ Copiado' : 'Copiar'}
        </button>
      </div>

      <div className="hero">
        <span>{resultado.principal.etiqueta}</span>
        <strong>{fm(resultado.principal.valor)}</strong>
      </div>

      <BreakdownBar
        aportado={resultado.aportado}
        interes={resultado.interes}
        etiquetaAportado={etiquetaAportado}
        etiquetaInteres={etiquetaInteres}
        formato={fm}
      />

      <dl className="metrics">
        <div>
          <dt>Monto total</dt>
          <dd>{fm(resultado.total)}</dd>
        </div>
        {resultado.detalle.map((item) => (
          <div key={item.etiqueta}>
            <dt>{item.etiqueta}</dt>
            <dd>{formatearDetalle(item, moneda)}</dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        className="btn ghost full"
        aria-expanded={verTabla}
        onClick={() => setVerTabla((v) => !v)}
      >
        {verTabla ? 'Ocultar' : 'Ver'} {resultado.tabla.amortizacion ? 'tabla de amortización' : 'evolución por periodo'}
      </button>

      {verTabla && <ScheduleTable tabla={resultado.tabla} formato={fm} />}

      <p className="disclaimer">
        Simulación educativa. No incluye comisiones, impuestos, seguros ni otros cargos.
      </p>
    </section>
  );
}
