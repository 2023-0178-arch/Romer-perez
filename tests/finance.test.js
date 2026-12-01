// Pruebas de las fórmulas (sin React). Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular } from '../src/utils/finance.js';

const base = { unidad: 'anios', frecuencia: 'mensual', aporte: '0' };
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);

test('Interés simple: P=1000, r=12%, t=2 → interés 240, total 1240', () => {
  const r = calcular('simple', { ...base, capital: '1000', tasa: '12', plazo: '2' });
  cerca(r.interes, 240);
  cerca(r.total, 1240);
});

test('Compuesto: P=1000, r=0%, t=2 → total 1000', () => {
  const r = calcular('compuesto', { ...base, capital: '1000', tasa: '0', plazo: '2' });
  cerca(r.total, 1000);
});

test('Compuesto mensual: P=1000, r=12%, t=1 → 1126.83', () => {
  const r = calcular('compuesto', { ...base, capital: '1000', tasa: '12', plazo: '1' });
  cerca(r.total, 1126.825);
});

test('Préstamo: P=1200, r=0%, t=1 → cuota 100', () => {
  const r = calcular('prestamo', { ...base, capital: '1200', tasa: '0', plazo: '1' });
  cerca(r.principal.valor, 100);
});

test('Préstamo: P=100000, r=12%, 24 meses → cuota 4707.35 y saldo final 0', () => {
  const r = calcular('prestamo', { ...base, capital: '100000', tasa: '12', plazo: '24', unidad: 'meses' });
  cerca(r.principal.valor, 4707.35);
  cerca(r.tabla.filas.at(-1).saldo, 0);
});

test('Ahorro con aportes: 0 inicial, 1000/mes, 0%, 1 año → 12000', () => {
  const r = calcular('ahorro', { ...base, capital: '0', aporte: '1000', tasa: '0', plazo: '1' });
  cerca(r.total, 12000);
});

test('Validación: capital negativo lanza error con campo marcado', () => {
  assert.throws(
    () => calcular('simple', { ...base, capital: '-100', tasa: '12', plazo: '2' }),
    (e) => Boolean(e.campos.capital)
  );
});
