import { useEffect, useState } from 'react';
import { partes } from '../lib/tiempo';

export default function Countdown({ inicio }: { inicio: string }) {
  const objetivo = Date.parse(inicio);
  // null on the server: real time only exists in the guest's browser.
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (ahora !== null && ahora >= objetivo) return <p className="cuenta-fin">La fiesta ya empezó.</p>;

  const p = ahora === null ? null : partes(objetivo - ahora);
  const celdas: [string, number | undefined][] = [
    ['días', p?.dias], ['horas', p?.horas], ['minutos', p?.minutos], ['segundos', p?.segundos],
  ];
  return (
    <div className="cuenta" role="timer" aria-label={p ? `Faltan ${p.dias} días y ${p.horas} horas` : 'Cuenta regresiva'}>
      {celdas.map(([nombre, valor]) => (
        <div key={nombre} className="cuenta-celda">
          <span className="cuenta-num">{valor === undefined ? '--' : String(valor).padStart(2, '0')}</span>
          <span className="cuenta-txt">{nombre}</span>
        </div>
      ))}
    </div>
  );
}
