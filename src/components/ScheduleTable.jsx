// Tabla generada con .map(): amortización del préstamo o evolución del saldo.
export default function ScheduleTable({ tabla, formato }) {
  return (
    <div className="table-wrap" tabIndex={0} aria-label="Tabla de resultados por periodo">
      <table>
        <thead>
          <tr>
            {tabla.columnas.map((c) => (
              <th key={c} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.filas.map((fila) => (
            <tr key={fila.periodo}>
              <th scope="row">{fila.periodo}</th>
              {tabla.amortizacion ? (
                <>
                  <td>{formato(fila.cuota)}</td>
                  <td>{formato(fila.interes)}</td>
                  <td>{formato(fila.capital)}</td>
                </>
              ) : (
                <td>{formato(fila.interes)}</td>
              )}
              <td>{formato(fila.saldo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
