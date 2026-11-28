import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { st, COLOR, clamp, suave, texturaBrillo } from './state';

const VELAS = [
  { x: -0.42, alto: 1.0, color: COLOR.p1 },
  { x: 0.42, alto: 1.35, color: COLOR.p2 },
];
const CIMA = 2.55; // top surface of the upper tier

function Perlas({ radio, y, n }: { radio: number; y: number; n: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      o.position.set(Math.cos(a) * radio, y, Math.sin(a) * radio);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [radio, y, n]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <sphereGeometry args={[0.075, 12, 12]} />
      <meshStandardMaterial color={COLOR.oro} metalness={1} roughness={0.22} />
    </instancedMesh>
  );
}

function Llama({ i, alto }: { i: number; alto: number }) {
  const llama = useRef<THREE.Group>(null!);
  const luz = useRef<THREE.PointLight>(null!);
  const nivel = useRef(1);
  useFrame(({ clock }, dt) => {
    nivel.current += ((st.encendida[i] ? 1 : 0) - nivel.current) * Math.min(1, dt * 7);
    const t = clock.elapsedTime;
    const parpadeo = st.reducido ? 1 : 1 + Math.sin(t * 13 + i * 2) * 0.06 + Math.sin(t * 7.3 + i) * 0.05;
    const n = nivel.current;
    llama.current.scale.set(n, n * parpadeo, n);
    llama.current.rotation.z = st.reducido ? 0 : Math.sin(t * 3 + i) * 0.08;
    luz.current.intensity = 3.5 * n * parpadeo;
  });
  return (
    <group position={[0, alto / 2 + 0.06, 0]}>
      <group ref={llama} position={[0, 0.2, 0]}>
        <mesh scale={[0.11, 0.26, 0.11]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color="#ffb347" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh scale={[0.05, 0.13, 0.05]} position={[0, -0.05, 0]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshBasicMaterial color="#fff6d8" />
        </mesh>
        <sprite scale={[1, 1, 1]}>
          <spriteMaterial map={texturaBrillo()} color="#ffb347" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      </group>
      <pointLight ref={luz} position={[0, 0.35, 0]} color="#ffb04a" distance={9} decay={1.6} />
    </group>
  );
}

export default function Cake() {
  const grupo = useRef<THREE.Group>(null!);
  useFrame(() => {
    const s = suave(clamp((st.formado - 0.8) / 0.3));
    grupo.current.visible = s > 0.001;
    grupo.current.scale.setScalar(Math.max(0.001, s));
  });

  const apagar = (i: number) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('inv:vela', { detail: { i } }));
  };
  const cursor = (c: string) => () => (document.body.style.cursor = c);

  return (
    <group ref={grupo}>
      {/* candlelight pool under the plate */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial map={texturaBrillo()} color="#ff9a3d" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position-y={0.07}>
        <cylinderGeometry args={[2.6, 2.4, 0.14, 72]} />
        <meshStandardMaterial color={COLOR.oro} metalness={1} roughness={0.2} />
      </mesh>
      <mesh position-y={0.85}>
        <cylinderGeometry args={[2, 2, 1.4, 72]} />
        <meshPhysicalMaterial color={COLOR.lila} roughness={0.5} clearcoat={0.6} clearcoatRoughness={0.3} sheen={1} sheenColor="#ffd1e8" />
      </mesh>
      <mesh position-y={0.85} rotation-x={Math.PI / 2}>
        <torusGeometry args={[2.01, 0.045, 12, 96]} />
        <meshStandardMaterial color={COLOR.oro} metalness={1} roughness={0.25} />
      </mesh>
      <mesh position-y={2.05}>
        <cylinderGeometry args={[1.35, 1.35, 1.0, 72]} />
        <meshPhysicalMaterial color="#c9a6dd" roughness={0.45} clearcoat={0.7} clearcoatRoughness={0.25} sheen={1} sheenColor="#ffe3f1" />
      </mesh>
      <Perlas radio={2.03} y={0.2} n={60} />
      <Perlas radio={1.38} y={1.6} n={44} />
      <Perlas radio={1.3} y={CIMA} n={40} />
      {VELAS.map((v, i) => (
        <group key={i} position={[v.x, CIMA + v.alto / 2, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, v.alto, 24]} />
            <meshPhysicalMaterial color={v.color} roughness={0.35} clearcoat={1} />
          </mesh>
          <mesh position-y={v.alto / 2 + 0.04}>
            <cylinderGeometry args={[0.012, 0.012, 0.08, 6]} />
            <meshBasicMaterial color="#2a1a10" />
          </mesh>
          <Llama i={i} alto={v.alto} />
          {/* generous invisible hit area so a finger can blow the candle out */}
          <mesh
            position-y={0.3}
            onClick={apagar(i)}
            onPointerOver={cursor('pointer')}
            onPointerOut={cursor('')}
          >
            <cylinderGeometry args={[0.3, 0.3, v.alto + 0.9, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const PUNTO_CIMA = new THREE.Vector3(0, CIMA + 0.6, 0);
