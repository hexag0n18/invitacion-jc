// Countdown parts for a remaining time in ms. Never negative.
export function partes(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, minutos: Math.floor(s / 60) % 60, segundos: s % 60 };
}

// UTC stamp for calendars: 20261212T220000Z
export const utc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function calendario(e: { titulo: string; inicio: string; horas: number; lugar: string; detalle: string }) {
  const ini = new Date(e.inicio);
  const fin = new Date(ini.getTime() + e.horas * 3600000);
  const google =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(e.titulo)}&dates=${utc(ini)}/${utc(fin)}` +
    `&details=${encodeURIComponent(e.detalle)}&location=${encodeURIComponent(e.lugar)}`;
  const esc = (t: string) => t.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//invitacion//ES', 'BEGIN:VEVENT',
    `UID:${utc(ini)}-cumpleanos@invitacion`, `DTSTAMP:${utc(ini)}`,
    `DTSTART:${utc(ini)}`, `DTEND:${utc(fin)}`,
    `SUMMARY:${esc(e.titulo)}`, `LOCATION:${esc(e.lugar)}`, `DESCRIPTION:${esc(e.detalle)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return { google, ics };
}
