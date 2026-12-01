export const MODOS = [
  { valor: 'prestamo', titulo: 'Préstamo', descripcion: 'Cuota fija mensual', icono: '⌂' },
  { valor: 'simple', titulo: 'Interés simple', descripcion: 'Sobre el capital inicial', icono: '%' },
  { valor: 'compuesto', titulo: 'Interés compuesto', descripcion: 'Interés sobre interés', icono: '↗' },
  { valor: 'ahorro', titulo: 'Plan de ahorro', descripcion: 'Con aportes mensuales', icono: '◎' },
];

// Componente controlado: no guarda estado propio, el padre decide el modo activo.
export default function ModeSelector({ valor, onChange }) {
  return (
    <div className="modes" role="radiogroup" aria-label="Tipo de simulación">
      {MODOS.map((modo) => {
        const activo = valor === modo.valor;
        return (
          <button
            key={modo.valor}
            type="button"
            role="radio"
            aria-checked={activo}
            className={activo ? 'mode active' : 'mode'}
            onClick={() => onChange(modo.valor)}
          >
            <span className="mode-icon" aria-hidden="true">{modo.icono}</span>
            <span className="mode-text">
              <strong>{modo.titulo}</strong>
              <small>{modo.descripcion}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
