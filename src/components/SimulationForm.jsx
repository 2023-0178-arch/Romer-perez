import InputField from './InputField.jsx';
import { MONEDAS } from '../utils/finance.js';

const ETIQUETA_CAPITAL = {
  prestamo: 'Monto del préstamo',
  simple: 'Capital inicial',
  compuesto: 'Capital inicial',
  ahorro: 'Depósito inicial',
};

export default function SimulationForm({ modo, datos, errores, moneda, onCampo, onSubmit, onReset }) {
  const simbolo = MONEDAS[moneda].simbolo;

  return (
    <form className="card form" onSubmit={onSubmit} noValidate>
      <h2 className="card-title">Datos de la simulación</h2>

      <InputField
        id="capital"
        label={ETIQUETA_CAPITAL[modo]}
        prefijo={simbolo}
        value={datos.capital}
        onChange={(v) => onCampo('capital', v)}
        error={errores.capital}
      />

      {modo === 'ahorro' && (
        <InputField
          id="aporte"
          label="Aporte mensual"
          prefijo={simbolo}
          value={datos.aporte}
          onChange={(v) => onCampo('aporte', v)}
          ayuda="Se deposita al final de cada mes."
          error={errores.aporte}
        />
      )}

      <InputField
        id="tasa"
        label="Tasa de interés anual"
        sufijo="%"
        value={datos.tasa}
        onChange={(v) => onCampo('tasa', v)}
        error={errores.tasa}
      />

      <InputField
        id="plazo"
        label="Plazo"
        value={datos.plazo}
        onChange={(v) => onCampo('plazo', v)}
        ayuda={datos.unidad === 'anios' ? 'Puedes usar decimales: 1.5 = 18 meses.' : 'Cantidad de meses.'}
        error={errores.plazo}
      >
        <select
          className="unit-select"
          aria-label="Unidad del plazo"
          value={datos.unidad}
          onChange={(e) => onCampo('unidad', e.target.value)}
        >
          <option value="anios">años</option>
          <option value="meses">meses</option>
        </select>
      </InputField>

      {modo === 'compuesto' && (
        <div className="field">
          <label htmlFor="frecuencia">Capitalización</label>
          <div className="input-wrap">
            <select
              id="frecuencia"
              className="full-select"
              value={datos.frecuencia}
              onChange={(e) => onCampo('frecuencia', e.target.value)}
            >
              <option value="mensual">Mensual (12 veces al año)</option>
              <option value="trimestral">Trimestral (4 veces al año)</option>
              <option value="semestral">Semestral (2 veces al año)</option>
              <option value="anual">Anual (1 vez al año)</option>
            </select>
          </div>
        </div>
      )}

      <div className="actions">
        <button type="submit" className="btn primary">Calcular</button>
        <button type="button" className="btn ghost" onClick={onReset}>Limpiar</button>
      </div>
    </form>
  );
}
