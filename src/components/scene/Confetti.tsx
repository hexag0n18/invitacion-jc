import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { st, COLOR } from './state';
import { PUNTO_CIMA } from './Cake';

// Foil confetti that bursts from the candles on every 'inv:confeti' event.
export default function Confetti({ n }: { n: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const sim = useMemo(
    () => ({ p: new Float32Array(n * 3), v: new Float32Array(n * 3), r: new Float32Array(n * 3), w: new Float32Array(n * 3), vida: new Float32Array(n), activo: false }),
    [n],
  );
  const o = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const colores = [COLOR.p1, COLOR.p2, COLOR.oro, COLOR.lila].map((c) => new THREE.Color(c));
    o.scale.setScalar(0);
    o.updateMatrix();
    for (let i = 0; i < n; i++) {
      ref.current.setColorAt(i, colores[i % colores.length]);
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceColor!.needsUpdate = true;
  }, [n, o]);

  useEffect(() => {
    const estallar = () => {
      if (st.reducido) return;
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        sim.p[k] = PUNTO_CIMA.x + (Math.random() - 0.5) * 0.6;
        sim.p[k + 1] = PUNTO_CIMA.y;
        sim.p[k + 2] = PUNTO_CIMA.z + (Math.random() - 0.5) * 0.6;
        const a = Math.random() * Math.PI * 2, fuerza = 2 + Math.random() * 5;
        sim.v[k] = Math.cos(a) * fuerza;
        sim.v[k + 1] = 3.5 + Math.random() * 4;
        sim.v[k + 2] = Math.sin(a) * fuerza;
        for (let j = 0; j < 3; j++) { sim.r[k + j] = Math.random() * 6; sim.w[k + j] = (Math.random() - 0.5) * 14; }
        sim.vida[i] = 2 + Math.random() * 1.5;
      }
      sim.activo = true;
    };
    window.addEventListener('inv:confeti', estallar);
    return () => window.removeEventListener('inv:confeti', estallar);
  }, [n, sim]);

  useFrame(({ clock }, delta) => {
    if (!sim.activo) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    let vivos = false;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      if (sim.vida[i] > 0) {
        sim.vida[i] -= dt;
        vivos = true;
        sim.v[k + 1] -= 7 * dt;
        const freno = 1 - 1.8 * dt; // air drag keeps paper floating down
        sim.v[k] = sim.v[k] * freno + Math.sin(t * 3 + i) * 0.6 * dt;
        sim.v[k + 1] *= freno;
        sim.v[k + 2] *= freno;
        for (let j = 0; j < 3; j++) { sim.p[k + j] += sim.v[k + j] * dt; sim.r[k + j] += sim.w[k + j] * dt; }
        o.position.set(sim.p[k], sim.p[k + 1], sim.p[k + 2]);
        o.rotation.set(sim.r[k], sim.r[k + 1], sim.r[k + 2]);
        o.scale.setScalar(Math.min(1, sim.vida[i] * 2));
      } else {
        o.scale.setScalar(0);
      }
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    sim.activo = vivos;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <planeGeometry args={[0.06, 0.11]} />
      <meshStandardMaterial side={THREE.DoubleSide} metalness={0.7} roughness={0.3} />
    </instancedMesh>
  );
}
