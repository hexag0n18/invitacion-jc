import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Cake from './scene/Cake';
import Particles from './scene/Particles';
import Confetti from './scene/Confetti';
import CameraRig from './scene/CameraRig';
import { st, FORMADO, COLOR } from './scene/state';

class Respaldo extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() { return { fallo: true }; }
  render() { return this.state.fallo ? <div className="scene-fallback" /> : this.props.children; }
}

function hayWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// Reacts to page events and advances the intro timeline.
function Director() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.5;

    st.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const yaAbierta = !document.documentElement.classList.contains('intro');
    if (yaAbierta || st.reducido) st.formado = FORMADO;
    if (yaAbierta) st.abierto = 1;

    const abrir = (e: Event) => {
      st.abriendo = true;
      if ((e as CustomEvent).detail?.instante || st.reducido) { st.formado = FORMADO; st.abierto = 1; }
    };
    const apagada = (e: Event) => { st.encendida[(e as CustomEvent).detail.i] = false; };
    const encender = () => { st.encendida = [true, true]; };
    addEventListener('inv:abrir', abrir);
    addEventListener('inv:vela-apagada', apagada);
    addEventListener('inv:encender', encender);
    return () => {
      removeEventListener('inv:abrir', abrir);
      removeEventListener('inv:vela-apagada', apagada);
      removeEventListener('inv:encender', encender);
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Adaptive resolution: if the device can't hold ~40 fps, lower the pixel ratio (twice at most).
  const setDpr = useThree((s) => s.setDpr);
  const medida = useRef({ t: 0, n: 0, nivel: 0, ventanas: 0 });
  useFrame((_, delta) => {
    const m = medida.current;
    if (m.nivel < 2 && delta < 0.5) {
      m.t += delta;
      m.n++;
      if (m.t > 1) {
        if (m.ventanas++ > 0 && m.n / m.t < 40) setDpr(++m.nivel === 1 ? 1 : 0.75); // first window skipped: shader compile
        m.t = m.n = 0;
      }
    }
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (st.formado < FORMADO) st.formado = Math.min(FORMADO, st.formado + dt * (st.abriendo ? 1.4 : 0.42));
    if (st.abriendo && st.abierto < 1) st.abierto = Math.min(1, st.abierto + dt / 1.8);
  });
  return null;
}

function LuzCursor() {
  const ref = useRef<THREE.DirectionalLight>(null!);
  useFrame((_, dt) => {
    const p = ref.current.position;
    p.x += (3 + st.puntero.x * 5 - p.x) * Math.min(1, dt * 3);
    p.y += (6 - st.puntero.y * 2.5 - p.y) * Math.min(1, dt * 3);
  });
  return <directionalLight ref={ref} position={[3, 6, 5]} intensity={1.3} color="#ffd9a8" />;
}

function Giro({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { if (!st.reducido) ref.current.rotation.y += dt * 0.06; });
  return <group ref={ref}>{children}</group>;
}

export default function Scene() {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => setWebgl(hayWebGL()), []);
  if (webgl === null) return null;
  if (!webgl) return <div className="scene-fallback" aria-hidden="true" />;

  const ligero = matchMedia('(pointer: coarse)').matches || innerWidth < 768;
  return (
    <div className="scene" aria-hidden="true">
      <Respaldo>
        <Canvas
          dpr={[1, ligero ? 1.5 : 2]}
          camera={{ fov: 40, position: [0, 1.6, 19], near: 0.1, far: 80 }}
          gl={{ antialias: !ligero, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[COLOR.noche]} />
          <fog attach="fog" args={[COLOR.noche, 14, 34]} />
          <hemisphereLight args={['#b9a2ff', COLOR.noche, 0.4]} />
          <LuzCursor />
          <pointLight position={[-5, 3, -4]} color={COLOR.p2} intensity={40} distance={18} />
          <pointLight position={[5, 1, -3]} color={COLOR.p1} intensity={25} distance={14} />
          <Director />
          <Giro>
            <Cake />
            <Particles n={ligero ? 700 : 1600} />
          </Giro>
          <Confetti n={ligero ? 140 : 280} />
          <CameraRig />
        </Canvas>
      </Respaldo>
    </div>
  );
}
