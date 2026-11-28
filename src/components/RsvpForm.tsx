import { useState } from 'react';

export default function RsvpForm() {
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok'>('idle');
  const [error, setError] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEstado('enviando');
    setError('');
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: f.get('nombre'),
          personas: Number(f.get('personas')),
          asiste: f.get('asiste') === 'si',
          nota: f.get('nota'),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error);
      setEstado('ok');
      window.dispatchEvent(new CustomEvent('inv:confeti'));
    } catch (err: any) {
      setError(err.message || 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.');
      setEstado('idle');
    }
  }

  if (estado === 'ok')
    return <p role="status" className="rsvp-ok">Confirmación guardada. Si algo cambia, envíala otra vez con el mismo nombre.</p>;

  return (
    <form className="rsvp-form" onSubmit={enviar}>
      <label>
        Tu nombre o el de tu familia
        <input name="nombre" required minLength={2} maxLength={120} placeholder="Familia López" />
      </label>
      <fieldset>
        <legend>¿Vienen?</legend>
        <label><input type="radio" name="asiste" value="si" defaultChecked /> Sí, ahí estaremos</label>
        <label><input type="radio" name="asiste" value="no" /> No podemos ir</label>
      </fieldset>
      <label>
        ¿Cuántas personas?
        <input name="personas" type="number" min={1} max={20} defaultValue={1} required />
      </label>
      <label>
        Nota (opcional)
        <textarea name="nota" maxLength={500} rows={2} placeholder="Alergias, quién viene contigo…" />
      </label>
      {error && <p role="alert" className="rsvp-error">{error}</p>}
      <button className="boton boton-luz" data-magnetic disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Confirmar asistencia'}
      </button>
    </form>
  );
}
