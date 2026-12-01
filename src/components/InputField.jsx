// Campo numérico reutilizable con prefijo/sufijo y mensaje de error.
export default function InputField({ id, label, value, onChange, prefijo, sufijo, ayuda, error, children }) {
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;
  return (
    <div className={error ? 'field has-error' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {prefijo && <span className="affix" aria-hidden="true">{prefijo}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="any"
          min="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={[ayuda && idAyuda, error && idError].filter(Boolean).join(' ') || undefined}
        />
        {sufijo && <span className="affix" aria-hidden="true">{sufijo}</span>}
        {children}
      </div>
      {error ? (
        <small id={idError} className="field-error">{error}</small>
      ) : (
        ayuda && <small id={idAyuda} className="field-help">{ayuda}</small>
      )}
    </div>
  );
}
