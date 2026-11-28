import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { st, clamp, suave } from './state';

type Toma = [pos: [number, number, number], mira: [number, number, number]];
// One camera shot per section (data-cam). Desktop keeps the cake right of the text; mobile keeps it above the panel.
const TOMAS: Record<string, { d: Toma; m: Toma }> = {
  hero: { d: [[0, 2.8, 8.5], [-2.6, 1.7, 0]], m: [[0, 3, 12], [0, 5.8, 0]] },
  fecha: { d: [[7, 4.8, 7.5], [-2.4, 1.4, 0]], m: [[4.5, 4.5, 9], [0, -0.4, 0]] },
  lugar: { d: [[1.5, 12, 4.5], [-3.2, 0.4, 0]], m: [[0.5, 11, 5], [0, -1.6, 0]] },
  galeria: { d: [[0, 6, 16], [0, 1, 0]], m: [[0, 6, 18], [0, 1, 0]] },
  rsvp: { d: [[4.5, 4.4, 6.5], [-2.6, 2.4, 0]], m: [[1.6, 4, 6.5], [0, 1.2, 0]] },
  cierre: { d: [[0, 1.6, 10], [0, 4.9, 0]], m: [[0, 1.6, 13], [0, 5.4, 0]] },
};

export default function CameraRig() {
  const { camera, size } = useThree();
  const marcas = useRef<{ top: number; toma: string }[]>([]);
  const v = useMemo(
    () => ({ pos: new THREE.Vector3(), mira: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), mirando: new THREE.Vector3(0, 1.4, 0), intro: new THREE.Vector3() }),
    [],
  );

  // Portrait screens get a wider lens so the cake fits across.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.fov = size.width / size.height < 0.8 ? 58 : 40;
    c.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const medir = () => {
      marcas.current = [...document.querySelectorAll<HTMLElement>('[data-cam]')].map((el) => ({
        top: el.getBoundingClientRect().top + window.scrollY,
        toma: el.dataset.cam!,
      }));
    };
    const mover = (e: PointerEvent) => {
      st.puntero.x = (e.clientX / innerWidth) * 2 - 1;
      st.puntero.y = (e.clientY / innerHeight) * 2 - 1;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(document.body);
    window.addEventListener('pointermove', mover, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('pointermove', mover); };
  }, []);

  useFrame(({ clock }, delta) => {
    const lado = size.width < 768 ? 'm' : 'd';
    const ms = marcas.current;
    const y = window.scrollY;
    let i = 0;
    while (i < ms.length - 1 && ms[i + 1].top <= y) i++;
    const A = TOMAS[ms[i]?.toma ?? 'hero'][lado];
    const B = ms[i + 1] ? TOMAS[ms[i + 1].toma][lado] : A;
    const t = ms[i + 1] ? suave(clamp((y - ms[i].top) / (ms[i + 1].top - ms[i].top))) : 0;
    v.pos.lerpVectors(v.a.fromArray(A[0]), v.b.fromArray(B[0]), t);
    v.mira.lerpVectors(v.a.fromArray(A[1]), v.b.fromArray(B[1]), t);
    if (!st.reducido) v.pos.add(v.a.set(st.puntero.x * 0.6, -st.puntero.y * 0.35, 0));

    // Intro: slow approach from far away; opening flies through the particle cloud into the first shot.
    const ab = suave(st.abierto);
    if (ab < 1) {
      const s = st.reducido ? 0 : Math.sin(clock.elapsedTime * 0.25);
      v.intro.set(s * 1.5, 1.6, 19 - st.formado * 2.5);
      v.pos.lerpVectors(v.intro, v.pos, ab);
      v.mira.lerpVectors(v.a.set(0, 1.5, 0), v.mira, ab);
    }

    const k = st.reducido ? 1 : 1 - Math.exp(-delta * 4);
    camera.position.lerp(v.pos, k);
    v.mirando.lerp(v.mira, k);
    camera.lookAt(v.mirando);
  });
  return null;
}
