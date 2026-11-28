import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partes, utc, calendario } from './tiempo.ts';

test('partes splits remaining time and never goes negative', () => {
  assert.deepEqual(partes(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), { dias: 2, horas: 3, minutos: 4, segundos: 5 });
  assert.deepEqual(partes(-5000), { dias: 0, horas: 0, minutos: 0, segundos: 0 });
});

test('dates use the venue offset and become UTC', () => {
  assert.equal(utc(new Date('2026-12-12T16:00:00-06:00')), '20261212T220000Z');
  const c = calendario({ titulo: 'Cumple', inicio: '2026-12-12T16:00:00-06:00', horas: 5, lugar: 'Calle 1, Centro', detalle: 'x' });
  assert.match(c.google, /dates=20261212T220000Z\/20261213T030000Z/);
  assert.match(c.ics, /LOCATION:Calle 1\\, Centro/);
});

test('weekday is computed in the venue time zone', () => {
  const dia = new Intl.DateTimeFormat('es', { weekday: 'long', timeZone: 'America/Mexico_City' }).format(new Date('2026-12-12T16:00:00-06:00'));
  assert.equal(dia, 'sábado');
});
