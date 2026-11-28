import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { Redis } from '@upstash/redis';

export type Rsvp = { nombre: string; personas: number; asiste: boolean; nota: string; fecha: string };

// On Vercel the disk is read-only, so RSVPs go to Upstash Redis when its env vars exist.
// Locally (no env vars) they go to a JSON file.
const redis = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL ? Redis.fromEnv() : null;
const CLAVE = 'confirmaciones'; // Redis hash: lowercased name -> Rsvp
const FILE = 'data/confirmaciones.json';

export async function leer(): Promise<Rsvp[]> {
  if (redis) return Object.values((await redis.hgetall<Record<string, Rsvp>>(CLAVE)) ?? {});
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

// Same name again replaces the earlier answer, so a guest can correct it.
export async function guardar(r: Rsvp) {
  const id = r.nombre.toLowerCase();
  if (redis) {
    await redis.hset(CLAVE, { [id]: r });
    return;
  }
  const lista = await leer();
  const i = lista.findIndex((x) => x.nombre.toLowerCase() === id);
  if (i >= 0) lista[i] = r; else lista.push(r);
  writeFileSync(FILE + '.tmp', JSON.stringify(lista, null, 2));
  renameSync(FILE + '.tmp', FILE); // atomic swap so a crash never leaves a half-written file
}
