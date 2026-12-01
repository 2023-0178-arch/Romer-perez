# ClaroFin · Simulador financiero en React

**Autor:** Romer Pérez
**Aplicación publicada:** https://2023-0178-arch.github.io/Romer-perez/
**Stack:** React + Vite + JavaScript + CSS (Mobile First)

ClaroFin es una versión propia del proyecto **FinanCalc** de la guía. Simula **préstamos, interés simple, interés compuesto y ahorro**, muestra los importes en **RD$** (o US$), valida las entradas y funciona desde 320 px de ancho.

---

## 1. Cómo ejecutar el proyecto

Requisito: [Node.js](https://nodejs.org) versión LTS.

```bash
npm install      # instala dependencias (solo la primera vez)
npm run dev      # abre http://localhost:5173
npm test         # ejecuta las pruebas de las fórmulas
npm run build    # genera la versión de producción en /dist
```

---

## 2. Capturas

### Vista móvil (375 px)

<p>
  <img src="docs/capturas/movil.png" alt="ClaroFin en vista móvil, modo préstamo con resultado" width="280">
  <img src="docs/capturas/movil-oscuro.png" alt="ClaroFin en vista móvil, tema oscuro, plan de ahorro" width="280">
</p>

### Vista escritorio (1280 px)

![ClaroFin en escritorio con tabla de amortización](docs/capturas/escritorio.png)

En móvil todo va en una sola columna y los modos se muestran en una cuadrícula de 2×2. Desde 820 px el formulario y el resultado se ponen lado a lado, y los cuatro modos quedan en una fila.

---

## 3. Estructura del proyecto

```
src/
  main.jsx                  Punto de entrada: monta <App /> en #root
  App.jsx                   Componente padre: estados y coordinación
  styles.css                Diseño Mobile First, variables CSS y tema oscuro
  hooks/
    useLocalStorage.js      Hook personalizado (useState + useEffect)
  utils/
    finance.js              Fórmulas, validación y formato de moneda (sin React)
  components/
    Header.jsx              Marca, selector RD$/US$ y tema claro/oscuro
    ModeSelector.jsx        Selector de modalidad (4 tarjetas)
    SimulationForm.jsx      Formulario de la simulación
    InputField.jsx          Campo numérico reutilizable con prefijo/sufijo y error
    ResultPanel.jsx         Resultado principal, métricas y botón Copiar
    BreakdownBar.jsx        Barra proporcional capital / interés
    ScheduleTable.jsx       Tabla de amortización o evolución por periodo
    HistoryList.jsx         Últimas 5 simulaciones (localStorage)
tests/
  finance.test.js           Pruebas automáticas con node:test
docs/capturas/              Capturas para la documentación
```

**Separación de responsabilidades:** los componentes solo muestran la interfaz. Toda la matemática está en `utils/finance.js`, que **no importa React**. Así las fórmulas se pueden probar con `npm test` sin abrir el navegador.

---

## 4. Explicación de dos componentes

### 4.1 `InputField.jsx`: campo reutilizable controlado

```jsx
export default function InputField({ id, label, value, onChange, prefijo, sufijo, ayuda, error, children }) {
  return (
    <div className={error ? 'field has-error' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {prefijo && <span className="affix">{prefijo}</span>}
        <input id={id} type="number" inputMode="decimal"
               value={value}
               onChange={(e) => onChange(e.target.value)}
               aria-invalid={Boolean(error)} />
        {sufijo && <span className="affix">{sufijo}</span>}
        {children}
      </div>
      {error ? <small className="field-error">{error}</small>
             : ayuda && <small className="field-help">{ayuda}</small>}
    </div>
  );
}
```

- **Qué hace:** dibuja una etiqueta, un campo numérico y, si hace falta, un prefijo (`RD$`), un sufijo (`%`), un texto de ayuda o un mensaje de error.
- **Props:** recibe todo desde el padre: `value`, `onChange`, `error`, etc. No tiene estado propio.
- **Input controlado:** `value` viene del estado de `App`, y cada vez que el usuario escribe, `onChange` le envía el nuevo texto al padre. React siempre muestra lo que dice el estado.
- **Renderizado condicional:** `{prefijo && ...}` solo dibuja el prefijo si existe. `error ? ... : ...` muestra el error en lugar de la ayuda.
- **`children`:** permite meter otro elemento dentro del campo. En el plazo se usa para el selector *años / meses*.
- **Reutilización:** el mismo componente sirve para capital, aporte, tasa y plazo, cambiando solo las props.
- **Accesibilidad:** `htmlFor` conecta la etiqueta con el campo, y `aria-invalid` avisa a los lectores de pantalla cuando hay un error.

### 4.2 `ResultPanel.jsx`: presentación del resultado

```jsx
export default function ResultPanel({ resultado, modo, moneda }) {
  const [copiado, setCopiado] = useState(false);
  const [verTabla, setVerTabla] = useState(false);

  if (!resultado) {
    return <section className="card result empty" aria-live="polite">…Aquí verás tu resultado…</section>;
  }

  const fm = (v) => formatoMoneda(v, moneda);
  return (
    <section className="card result" aria-live="polite">
      <div className="hero">
        <span>{resultado.principal.etiqueta}</span>
        <strong>{fm(resultado.principal.valor)}</strong>
      </div>
      <BreakdownBar aportado={resultado.aportado} interes={resultado.interes} formato={fm} … />
      <dl className="metrics">
        {resultado.detalle.map((item) => (<div key={item.etiqueta}>…</div>))}
      </dl>
      <button onClick={() => setVerTabla((v) => !v)}>Ver tabla</button>
      {verTabla && <ScheduleTable tabla={resultado.tabla} formato={fm} />}
    </section>
  );
}
```

- **Qué hace:** muestra el resultado principal en grande, la barra capital/interés, las métricas y una tabla que se puede abrir y cerrar.
- **Dos estados:** si `resultado` es `null`, muestra un mensaje de espera. Si tiene datos, muestra las cifras. Por eso `result` empieza en `null` en `App`.
- **Estado local con `useState`:** `copiado` y `verTabla` solo le importan a este componente, así que viven aquí y no en `App`.
- **Composición:** usa otros componentes, `BreakdownBar` y `ScheduleTable`, y les pasa datos por props.
- **Listas con `.map()`:** las métricas y las filas de la tabla se generan recorriendo arreglos, cada una con su `key`.
- **Formato:** `formatoMoneda` (con `Intl.NumberFormat`) convierte los números en texto `RD$1,240.00`. La matemática sigue trabajando con números.
- **`aria-live="polite"`:** los lectores de pantalla anuncian el resultado cuando cambia.

---

## 5. Hooks y props

| Hook | Dónde | Para qué |
|---|---|---|
| `useState` | `App.jsx` | `modo`, `datos` (todos los campos en un objeto), `resultado`, `errores`, `aviso` |
| `useState` | `ResultPanel.jsx` | `copiado`, `verTabla` (estado local) |
| `useEffect` | `App.jsx` | Cambia `document.title` según el modo activo, y aplica el tema claro/oscuro al `<html>` |
| `useEffect` | `useLocalStorage.js` | Guarda moneda, tema e historial en `localStorage` cada vez que cambian |
| Hook propio | `useLocalStorage.js` | Funciona como `useState`, pero el valor sobrevive al recargar la página |

**Actualizar un campo sin modificar el estado directamente:**

```js
const cambiarCampo = (campo, valor) => {
  setDatos((prev) => ({ ...prev, [campo]: valor })); // copia nueva del objeto
  setErrores((prev) => ({ ...prev, [campo]: undefined }));
  limpiarResultado();
};
```

**Flujo de props:** `App` tiene el estado y lo pasa hacia abajo (`datos`, `errores`, `resultado`). Los hijos avisan hacia arriba con funciones (`onCampo`, `onSubmit`, `onChange`). Por ejemplo, `ModeSelector` no sabe cuál modo está activo por sí solo: lo recibe en `valor` y avisa con `onChange`.

---

## 6. Fórmulas

Las tasas se escriben como porcentaje anual (12 = 12 %).

| Modo | Fórmula |
|---|---|
| Interés simple | `I = P · r · t` → total `P + I` |
| Interés compuesto | `F = P · (1 + r/n)^(n·t)`, donde `n` = 12, 4, 2 o 1 según la capitalización |
| Ahorro con aportes | Cada mes: `saldo = saldo · (1 + r/12) + aporte` |
| Préstamo (cuota fija) | `C = P · i / (1 − (1 + i)^(−m))`, con `i = r/12` y `m` meses. Si la tasa es 0: `C = P / m` |

> Simulación educativa: no incluye seguros, impuestos, comisiones ni cambios de tasa.

### Validación

`validar()` en `finance.js` devuelve un objeto `{ campo: mensaje }`. Si encuentra errores, `calcular()` lanza un `Error` con esos campos. `App` lo atrapa con `try/catch` y muestra cada mensaje debajo de su campo.

- Capital vacío o negativo → *"Escribe un monto válido (0 o mayor)."*
- Capital en 0 (excepto en ahorro) → *"El monto debe ser mayor que cero."*
- Tasa negativa → *"La tasa no puede ser negativa."*
- Plazo en 0 o negativo → *"El plazo debe ser mayor que cero."*
- Préstamo de menos de un mes → *"El préstamo debe durar al menos un mes."*
- Ahorro sin depósito ni aporte → *"Indica un depósito inicial o un aporte mensual."*

---

## 7. Demostración

### Un cálculo: interés simple (caso de la guía)

Entrada: capital **RD$ 1,000**, tasa **12 %**, plazo **2 años**.
Cálculo: `1000 × 0.12 × 2 = 240` → total `1000 + 240 = 1240`.

![Demostración de cálculo de interés simple](docs/capturas/demo-calculo.png)

Resultado: **interés RD$ 240.00** y **monto total RD$ 1,240.00**, igual que en la tabla de la guía. ✅

### Una validación: capital negativo

Entrada: capital **−100**, tasa 12 %, plazo 2 años.

![Demostración de validación con capital negativo](docs/capturas/demo-validacion.png)

No se calcula nada. Aparece el aviso general *"Revisa los campos marcados."* y, debajo del capital, el mensaje específico en rojo. ✅

**Secuencia del evento Calcular:**
1. El usuario escribe en `InputField` → `onChange` avisa a `SimulationForm` → `App` actualiza `datos`.
2. Al enviar, `enviar()` ejecuta `event.preventDefault()` para que la página no se recargue.
3. `calcular()` valida y devuelve un objeto de resultados, o lanza un error.
4. `App` guarda `resultado` o `errores`, y React vuelve a dibujar la interfaz.

---

## 8. Pruebas (casos de la guía)

Se ejecutan con `npm test`, y también automáticamente en GitHub Actions antes de cada publicación.

| Caso | Entrada | Esperado | Estado |
|---|---|---|---|
| Interés simple | P=1000, r=12 %, t=2 | Interés 240, total 1240 | ✅ |
| Compuesto | P=1000, r=0 %, t=2 | Total 1000 | ✅ |
| Compuesto mensual | P=1000, r=12 %, t=1 | Total 1126.83 | ✅ |
| Préstamo | P=1200, r=0 %, t=1 | Cuota 100 | ✅ |
| Préstamo | P=100 000, r=12 %, 24 meses | Cuota 4707.35, saldo final 0 | ✅ |
| Ahorro con aportes | 0 inicial, 1000/mes, 0 %, 1 año | 12 000 | ✅ |
| Validación | P=−100, r=12 %, t=2 | Error en el campo capital | ✅ |
| Limpiar | Cambiar valores y pulsar Limpiar | Campos restablecidos | ✅ (manual) |

---

## 9. Diferencias con FinanCalc

| FinanCalc (guía) | ClaroFin |
|---|---|
| Pestañas de texto | Tarjetas de modo con ícono y descripción |
| Plazo solo en años | Plazo en años o meses |
| Ahorro con un único depósito | Ahorro con aportes mensuales |
| Compuesto siempre mensual | Capitalización mensual, trimestral, semestral o anual + tasa efectiva |
| Un error general | Errores junto a cada campo |
| Solo RD$ | RD$ / US$ |
| Sin historial | Últimas 5 simulaciones con `localStorage` |
| Sin tabla | Tabla de amortización / evolución con `.map()` |
| — | Barra capital vs. interés, botón Copiar, tema claro/oscuro |

Con esto quedan hechas varias actividades de ampliación de la guía: botón Copiar, RD$/USD, depósitos mensuales, historial con `localStorage` + `useEffect` y tabla de amortización.
