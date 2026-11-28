import { readFileSync, writeFileSync, renameSync } from 'node:fs';

export type Rsvp = { nombre: string; personas: number; asiste: boolean; nota: string; fecha: string };

// shortcut: JSON file on local disk, fine for one small party; move to a database if hosting has no persistent disk.
const FILE = 'data/confirmaciones.json';

export function leer(): Rsvp[] {
  try { return JSON.parse(readFileSync(FILE, 'utf8')); } catch { return []; }
}

export function validar(body: any): Rsvp | string {
  const nombre = String(body?.nombre ?? '').trim();
  const personas = Number(body?.personas);
  if (nombre.length < 2 || nombre.length > 120) return 'Escribe tu nombre o el de tu familia.';
  if (!Number.isInteger(personas) || personas < 1 || personas > 20) return 'Indica cuántas personas vienen (de 1 a 20).';
  if (typeof body?.asiste !== 'boolean') return 'Indica si vas a venir.';
  return {
    nombre,
    personas: body.asiste ? personas : 0,
    asiste: body.asiste,
    nota: String(body?.nota ?? '').trim().slice(0, 500),
    fecha: new Date().toISOString(),
  };
}

export function guardar(r: Rsvp) {
  const lista = leer();
  // Same name again replaces the earlier answer, so a guest can correct it.
  const i = lista.findIndex((x) => x.nombre.toLowerCase() === r.nombre.toLowerCase());
  if (i >= 0) lista[i] = r; else lista.push(r);
  writeFileSync(FILE + '.tmp', JSON.stringify(lista, null, 2));
  renameSync(FILE + '.tmp', FILE); // atomic swap so a crash never leaves a half-written file
}
