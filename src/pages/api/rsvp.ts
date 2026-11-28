import type { APIRoute } from 'astro';
import { validar, guardar } from '../../lib/rsvp';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const r = validar(body);
  if (typeof r === 'string') return Response.json({ error: r }, { status: 400 });
  try {
    await guardar(r);
  } catch (err) {
    console.error('RSVP no guardado', err);
    return Response.json({ error: 'No se pudo guardar tu confirmación. Inténtalo de nuevo en unos minutos.' }, { status: 500 });
  }
  return Response.json({ ok: true });
};
