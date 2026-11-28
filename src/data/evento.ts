// Event data. Names, date and venue are set; age, exact location link and photos are still pending.
export const evento = {
  festejadas: [
    { nombre: 'Juana', edad: undefined as number | undefined },
    { nombre: 'Silvia', edad: undefined as number | undefined },
  ],
  // ISO date with the venue's UTC offset, so the countdown is right for every guest.
  inicio: '2026-12-26T16:00:00-05:00',
  duracionHoras: 5,
  zonaHoraria: 'America/Lima',
  lugar: {
    nombre: 'Salón de eventos El Bambú',
    direccion: 'Pillca Marca - Huánuco',
    // Exact location link: in Google Maps, drop a pin on the venue > Share > Copy link (e.g. https://maps.app.goo.gl/...).
    // While empty, the buttons search by address.
    enlace: 'https://maps.app.goo.gl/udJxSJNCroZ1WE4v7',
    // Pin for the map inside the page ("lat,lng"). A short link can't be embedded; open it and copy the numbers it shows.
    //coordenadas: '-10.108921,-76.205517',
  },
  vestimenta: 'Vestimenta formal.',
  regalo: 'El mejor regalo es tu compañía. Pero un presente no estaría de más.',
  // Put photos in public/galeria/ and list them here: { src: '/galeria/foto1.jpg', alt: 'Rosa y Carmen en 1985' }
  fotos: [] as { src: string; alt: string }[],
};
