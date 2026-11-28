import * as THREE from 'three';

// Shared, mutable scene state read inside useFrame (no React re-renders per frame).
export const FORMADO = 1.6; // 0..1 particles converge, ~0.8..1.1 cake appears, 1.05..1.6 particles disperse
export const st = {
  formado: 0,
  abierto: 0,
  abriendo: false,
  encendida: [true, true],
  reducido: false,
  puntero: { x: 0, y: 0 },
};

export const COLOR = { p1: '#ff7a3d', p2: '#2ec4b6', oro: '#f5c451', lila: '#e9d8f2', noche: '#1c0b26' };

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const suave = (t: number) => t * t * (3 - 2 * t);

let brillo: THREE.CanvasTexture | null = null;
// Soft round glow used by particles, flame halos and the light pool.
export function texturaBrillo() {
  if (brillo) return brillo;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.3, 'rgba(255,255,255,.5)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return (brillo = new THREE.CanvasTexture(c));
}
