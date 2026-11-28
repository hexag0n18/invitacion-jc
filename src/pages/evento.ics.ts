import { evento } from '../data/evento';
import { calendario } from '../lib/tiempo';

const [a, b] = evento.festejadas;

export const GET = () =>
  new Response(
    calendario({
      titulo: `Cumpleaños de ${a.nombre} y ${b.nombre}`,
      inicio: evento.inicio,
      horas: evento.duracionHoras,
      lugar: `${evento.lugar.nombre}, ${evento.lugar.direccion}`,
      detalle: evento.vestimenta,
    }).ics,
    { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="cumpleanos.ics"' } },
  );
