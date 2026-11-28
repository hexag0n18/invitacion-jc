import { useRef, useState, type PointerEvent as RPE } from 'react';

type Foto = { src: string; alt: string };

// Polaroid strip with 3D tilt and a lightbox. With no real photos, it shows frames clearly marked as pending.
export default function Gallery({ fotos }: { fotos: Foto[] }) {
  const items: Foto[] = fotos.length ? fotos : Array.from({ length: 5 }, () => ({ src: '', alt: 'Foto pendiente' }));
  const dlg = useRef<HTMLDialogElement>(null);
  const toque = useRef(0);
  const [actual, setActual] = useState(0);

  const abrir = (i: number) => { setActual(i); dlg.current?.showModal(); };
  const mover = (d: number) => setActual((i) => (i + d + items.length) % items.length);

  const inclinar = (e: RPE<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -16}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  };
  const soltar = (e: RPE<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  const foto = items[actual];
  return (
    <>
      <ul className="galeria">
        {items.map((f, i) => (
          <li key={i} style={{ ['--i' as string]: i }}>
            <button className="polaroid" onClick={() => abrir(i)} onPointerMove={inclinar} onPointerLeave={soltar} aria-label={`Ver ${f.alt}, ${i + 1} de ${items.length}`}>
              {f.src ? <img src={f.src} alt="" loading="lazy" /> : <span className="foto-pendiente" aria-hidden="true">Foto pendiente</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className="lightbox"
        aria-label="Foto ampliada"
        onClick={(e) => e.target === dlg.current && dlg.current.close()}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); }}
        onPointerDown={(e) => (toque.current = e.clientX)}
        onPointerUp={(e) => { const dx = e.clientX - toque.current; if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1); }}
      >
        <figure key={actual}>
          {foto.src ? <img src={foto.src} alt={foto.alt} /> : <span className="foto-pendiente grande">Foto pendiente</span>}
          <figcaption>{foto.alt}. {actual + 1} de {items.length}</figcaption>
        </figure>
        <div className="lightbox-nav">
          <button className="boton boton-sec" onClick={() => mover(-1)}>Anterior</button>
          <button className="boton boton-sec" onClick={() => mover(1)}>Siguiente</button>
          <button className="boton" onClick={() => dlg.current?.close()} autoFocus>Cerrar</button>
        </div>
      </dialog>
    </>
  );
}
