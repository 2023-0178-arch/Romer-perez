# ClaroFin · Simulador financiero en React

Versión alternativa del proyecto **FinanCalc**. Usa el mismo stack (React + Vite + JavaScript + CSS) y los mismos conceptos (componentes, props, `useState`, `useEffect`, formularios controlados, Mobile First). Cambian el diseño, la estructura de componentes y varias funciones.

## Cómo ejecutarlo

```bash
npm install
npm run dev      # abre http://localhost:5173
npm test         # pruebas de las fórmulas (casos de la guía incluidos)
npm run build    # versión de producción en /dist
```

## Qué cambia respecto a FinanCalc

| FinanCalc (guía) | ClaroFin (esta versión) |
|---|---|
| Pestañas de texto | Tarjetas de modo con ícono y descripción (`role="radiogroup"`) |
| Plazo solo en años | Plazo en **años o meses** |
| Ahorro con un único depósito | Ahorro con **aportes mensuales** |
| Compuesto siempre mensual | Capitalización **mensual, trimestral, semestral o anual** + tasa efectiva |
| Un error general | **Errores por campo** junto a cada input (`aria-invalid`) |
| Solo RD$ | Cambio **RD$ / US$** |
| Sin historial | **Últimas 5 simulaciones** guardadas con `localStorage` |
| Sin tabla | **Tabla de amortización** / evolución por periodo con `.map()` |
| — | Barra capital vs. interés, botón **Copiar**, tema **claro/oscuro** |

## Estructura

```
src/
  main.jsx                 Punto de entrada
  App.jsx                  Estado global y coordinación
  styles.css               Diseño Mobile First (variables CSS, tema oscuro)
  hooks/useLocalStorage.js Hook personalizado (useState + useEffect)
  utils/finance.js         Fórmulas, validación y formato de moneda (sin React)
  components/
    Header.jsx             Marca, selector de moneda y tema
    ModeSelector.jsx       Selector de modalidad
    SimulationForm.jsx     Formulario
    InputField.jsx         Campo reutilizable con prefijo/sufijo y error
    ResultPanel.jsx        Resultado principal y métricas
    BreakdownBar.jsx       Barra proporcional capital / interés
    ScheduleTable.jsx      Tabla de amortización o evolución
    HistoryList.jsx        Historial de simulaciones
tests/finance.test.js      Pruebas con node:test
```

## Fórmulas

- **Interés simple:** `I = P · r · t`, total `P + I`.
- **Interés compuesto:** `F = P · (1 + r/n)^(n·t)`, donde `n` es la frecuencia de capitalización.
- **Ahorro con aportes:** cada mes `saldo = saldo · (1 + r/12) + aporte` (depósito al final del mes).
- **Préstamo (cuota fija):** `C = P · i / (1 − (1 + i)^(−m))`, con `i = r/12`. Si la tasa es 0, `C = P / m`.

> Simulación educativa: no incluye seguros, impuestos, comisiones ni cambios de tasa.

## Pruebas incluidas

| Caso | Entrada | Esperado |
|---|---|---|
| Interés simple | P=1000, r=12 %, t=2 | Interés 240, total 1240 |
| Compuesto | P=1000, r=0 %, t=2 | Total 1000 |
| Préstamo | P=1200, r=0 %, t=1 | Cuota 100 |
| Préstamo | P=100 000, r=12 %, 24 meses | Cuota 4707.35, saldo final 0 |
| Ahorro | 0 inicial, 1000/mes, 0 %, 1 año | 12 000 |
| Validación | P=−100 | Error en el campo capital |
