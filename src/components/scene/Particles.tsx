import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { st, COLOR, clamp, suave, texturaBrillo } from './state';

// Random point on the cake's surfaces, where particles gather before it appears.
function puntoPastel(out: Float32Array, k: number) {
  const a = Math.random() * Math.PI * 2;
  const r = Math.random();
  let radio: number, y: number;
  if (r < 0.5) { radio = 2; y = 0.15 + Math.random() * 1.4; }
  else if (r < 0.8) { radio = 1.35; y = 1.55 + Math.random(); }
  else { radio = Math.sqrt(Math.random()) * 1.35; y = 2.55; }
  out[k] = Math.cos(a) * radio; out[k + 1] = y; out[k + 2] = Math.sin(a) * radio;
}

function esfera(out: Float32Array, k: number, min: number, max: number, yMin: number) {
  const a = Math.random() * Math.PI * 2;
  const c = Math.random() * 2 - 1;
  const r = min + Math.random() * (max - min);
  const s = Math.sqrt(1 - c * c);
  out[k] = Math.cos(a) * s * r; out[k + 1] = Math.max(yMin, c * r + 1.5); out[k + 2] = Math.sin(a) * s * r;
}

export default function Particles({ n }: { n: number }) {
  const ref = useRef<THREE.Points>(null!);
  const d = useMemo(() => {
    const inicio = new Float32Array(n * 3), meta = new Float32Array(n * 3), aire = new Float32Array(n * 3);
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), fase = new Float32Array(n);
    const paleta = [new THREE.Color(COLOR.oro), new THREE.Color(COLOR.p1), new THREE.Color(COLOR.p2), new THREE.Color('#fff1cc')];
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      esfera(inicio, k, 6, 14, -4);
      puntoPastel(meta, k);
      esfera(aire, k, 3.2, 10, -1);
      fase[i] = Math.random() * Math.PI * 2;
      const r = Math.random();
      paleta[r < 0.6 ? 0 : r < 0.72 ? 1 : r < 0.84 ? 2 : 3].toArray(col, k);
    }
    pos.set(inicio);
    return { inicio, meta, aire, pos, col, fase };
  }, [n]);

  useFrame(({ clock }) => {
    const f = st.formado;
    const junta = suave(clamp(f));
    const suelta = suave(clamp((f - 1.05) / 0.55));
    const t = clock.elapsedTime * (st.reducido ? 0 : 1);
    const { inicio, meta, aire, pos, fase } = d;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      const w = Math.sin(t * 0.4 + fase[i]) * 0.35;
      for (let j = 0; j < 3; j++) {
        const reunido = inicio[k + j] + (meta[k + j] - inicio[k + j]) * junta;
        const flota = aire[k + j] + (j === 1 ? w : w * 0.6);
        pos[k + j] = reunido + (flota - reunido) * suelta;
      }
    }
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[d.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[d.col, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.11}
        map={texturaBrillo()}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
