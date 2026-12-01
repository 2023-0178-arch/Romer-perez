// ClaroFin · Módulo de cálculos financieros
// Este archivo NO importa React: solo trabaja con números.
// Todas las tasas se escriben como porcentaje anual (ej.: 12 significa 12 %).

// Frecuencias de capitalización disponibles (veces por año)
export const FRECUENCIAS = {
  mensual: 12,
  trimestral: 4,
  semestral: 2,
  anual: 1,
};

// Monedas soportadas para el formato de salida
export const MONEDAS = {
  DOP: { locale: 'es-DO', simbolo: 'RD$' },
  USD: { locale: 'en-US', simbolo: 'US$' },
};

export const formatoMoneda = (monto, moneda = 'DOP') =>
  new Intl.NumberFormat(MONEDAS[moneda].locale, {
    style: 'currency',
    currency: moneda,
    minimumFractionDigits: 2,
  }).format(monto);

// Convierte el plazo a meses según la unidad elegida
export const aMeses = (plazo, unidad) =>
  unidad === 'meses' ? Number(plazo) : Number(plazo) * 12;

// Valida las entradas y devuelve un objeto { campo: mensaje }.
// Si el objeto está vacío, los datos son válidos.
export function validar(modo, datos) {
  const errores = {};
  const capital = Number(datos.capital);
  const tasa = Number(datos.tasa);
  const plazo = Number(datos.plazo);
  const aporte = Number(datos.aporte || 0);

  if (datos.capital === '' || !Number.isFinite(capital) || capital < 0)
    errores.capital = 'Escribe un monto válido (0 o mayor).';
  else if (modo !== 'ahorro' && capital === 0)
    errores.capital = 'El monto debe ser mayor que cero.';

  if (datos.tasa === '' || !Number.isFinite(tasa) || tasa < 0)
    errores.tasa = 'La tasa no puede ser negativa.';
  else if (tasa > 200) errores.tasa = 'Revisa la tasa: parece demasiado alta.';

  if (datos.plazo === '' || !Number.isFinite(plazo) || plazo <= 0)
    errores.plazo = 'El plazo debe ser mayor que cero.';
  else if (modo === 'prestamo' && Math.round(aMeses(plazo, datos.unidad)) < 1)
    errores.plazo = 'El préstamo debe durar al menos un mes.';

  if (modo === 'ahorro') {
    if (!Number.isFinite(aporte) || aporte < 0)
      errores.aporte = 'El aporte no puede ser negativo.';
    else if (capital === 0 && aporte === 0)
      errores.aporte = 'Indica un depósito inicial o un aporte mensual.';
  }
  return errores;
}

// ---------- Fórmulas ----------

export function interesSimple(P, tasaAnual, meses) {
  const r = tasaAnual / 100;
  const anios = meses / 12;
  const interes = P * r * anios;
  const filas = [];
  for (let a = 1; a <= Math.ceil(anios); a++) {
    const t = Math.min(a, anios);
    filas.push({ periodo: `Año ${a}`, interes: P * r * t, saldo: P + P * r * t });
  }
  return {
    principal: { etiqueta: 'Interés generado', valor: interes },
    total: P + interes,
    aportado: P,
    interes,
    detalle: [
      { etiqueta: 'Interés por año', valor: P * r },
      { etiqueta: 'Interés por mes', valor: (P * r) / 12 },
    ],
    tabla: { columnas: ['Periodo', 'Interés acumulado', 'Saldo'], filas },
  };
}

export function interesCompuesto(P, tasaAnual, meses, frecuencia = 'mensual') {
  const n = FRECUENCIAS[frecuencia];
  const r = tasaAnual / 100;
  const anios = meses / 12;
  const total = P * Math.pow(1 + r / n, n * anios);
  const tasaEfectiva = (Math.pow(1 + r / n, n) - 1) * 100;
  const filas = [];
  for (let a = 1; a <= Math.ceil(anios); a++) {
    const t = Math.min(a, anios);
    const saldo = P * Math.pow(1 + r / n, n * t);
    filas.push({ periodo: `Año ${a}`, interes: saldo - P, saldo });
  }
  return {
    principal: { etiqueta: 'Monto futuro', valor: total },
    total,
    aportado: P,
    interes: total - P,
    detalle: [
      { etiqueta: 'Tasa efectiva anual', valor: tasaEfectiva, tipo: 'porcentaje' },
      { etiqueta: 'Crecimiento', valor: P > 0 ? ((total - P) / P) * 100 : 0, tipo: 'porcentaje' },
    ],
    tabla: { columnas: ['Periodo', 'Interés acumulado', 'Saldo'], filas },
  };
}

// Ahorro con depósito inicial + aportes mensuales al final de cada mes.
// Capitalización mensual.
export function ahorro(P, tasaAnual, meses, aporteMensual = 0) {
  const i = tasaAnual / 100 / 12;
  const totalMeses = Math.round(meses);
  let saldo = P;
  let aportado = P;
  const filas = [];
  for (let m = 1; m <= totalMeses; m++) {
    saldo = saldo * (1 + i) + aporteMensual;
    aportado += aporteMensual;
    if (m % 12 === 0 || m === totalMeses) {
      filas.push({ periodo: `Mes ${m}`, interes: saldo - aportado, saldo });
    }
  }
  return {
    principal: { etiqueta: 'Ahorro proyectado', valor: saldo },
    total: saldo,
    aportado,
    interes: saldo - aportado,
    detalle: [
      { etiqueta: 'Total depositado', valor: aportado },
      { etiqueta: 'Número de aportes', valor: totalMeses, tipo: 'numero' },
    ],
    tabla: { columnas: ['Periodo', 'Interés ganado', 'Saldo'], filas },
  };
}

// Préstamo con cuota fija (sistema francés).
export function prestamo(P, tasaAnual, mesesEntrada) {
  const meses = Math.round(mesesEntrada);
  const i = tasaAnual / 100 / 12;
  const cuota = i === 0 ? P / meses : (P * i) / (1 - Math.pow(1 + i, -meses));
  let saldo = P;
  const filas = [];
  for (let m = 1; m <= meses; m++) {
    const interesMes = saldo * i;
    const capitalMes = cuota - interesMes;
    saldo = Math.max(saldo - capitalMes, 0);
    filas.push({ periodo: `Cuota ${m}`, cuota, interes: interesMes, capital: capitalMes, saldo });
  }
  const total = cuota * meses;
  return {
    principal: { etiqueta: 'Cuota mensual', valor: cuota },
    total,
    aportado: P,
    interes: total - P,
    detalle: [
      { etiqueta: 'Número de cuotas', valor: meses, tipo: 'numero' },
      { etiqueta: 'Pagas por cada 1 prestado', valor: total / P, tipo: 'factor' },
    ],
    tabla: { columnas: ['Cuota', 'Pago', 'Interés', 'Capital', 'Saldo'], filas, amortizacion: true },
  };
}

// Punto de entrada único: convierte textos a números y delega en la fórmula correcta.
export function calcular(modo, datos) {
  const errores = validar(modo, datos);
  if (Object.keys(errores).length > 0) {
    const error = new Error('Revisa los campos marcados.');
    error.campos = errores;
    throw error;
  }
  const P = Number(datos.capital);
  const tasa = Number(datos.tasa);
  const meses = aMeses(datos.plazo, datos.unidad);

  switch (modo) {
    case 'simple':
      return interesSimple(P, tasa, meses);
    case 'compuesto':
      return interesCompuesto(P, tasa, meses, datos.frecuencia);
    case 'ahorro':
      return ahorro(P, tasa, meses, Number(datos.aporte || 0));
    case 'prestamo':
      return prestamo(P, tasa, meses);
    default:
      throw new Error('Selecciona un tipo de cálculo válido.');
  }
}
