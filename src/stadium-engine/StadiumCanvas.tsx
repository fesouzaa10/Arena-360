import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import type { SeatRef, SeatStatus, StadiumConfig } from '../types';
import { SectorMesh, type HoverInfo } from './SectorMesh';
import { Field, Structures } from './Environment';
import { createSkyTexture } from './textures';
import { eyeFor } from './seatMath';

export interface StadiumCanvasProps {
  config: StadiumConfig; night: boolean; mode: 'map' | 'seat'; selection: SeatRef | null;
  statusOf: (s: string, r: number, c: number) => SeatStatus; statusVersion: number;
  highlightSector: string | null; onHover: (h: HoverInfo | null) => void;
  onPick: (sectorId: string, hint: { row: number; seat: number }) => void;
  onFlight?: (flying: boolean) => void; flying?: boolean; returnView?: { pos: [number, number, number]; target: [number, number, number] } | null;
}

gsap.ticker.lagSmoothing(0); // voos dependem de tempo real, mesmo em GPUs lentas
const DAY_BG = new THREE.Color('#77776f'), NIGHT_BG = new THREE.Color('#06070b');

function Scene(p: StadiumCanvasProps) {
  const { config: cfg } = p;
  const { camera, scene, gl, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const controls = useRef<any>(null);
  const lampMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const amb = useRef<THREE.AmbientLight>(null!), hemi = useRef<THREE.HemisphereLight>(null!), sun = useRef<THREE.DirectionalLight>(null!);
  const spots = useRef<(THREE.SpotLight | null)[]>([]);
  const sky = useRef<THREE.Mesh>(null!);
  const skyTex = useMemo(() => createSkyTexture(), []);
  const k = useRef({ night: p.night ? 1 : 0, seat: 0 });
  const flying = useRef(false);
  const eye = useRef(new THREE.Vector3());
  const look = useRef({ yaw: 0, pitch: 0, fov: cfg.camera.seatFov });
  const mapCam = useRef({ pos: new THREE.Vector3(...cfg.camera.map.position), target: new THREE.Vector3(...cfg.camera.map.target) });
  const modeRef = useRef<'map' | 'seat'>('map');
  const first = useRef(true);
  const tween = useRef<gsap.core.Tween | null>(null);

  useEffect(() => { scene.background = DAY_BG.clone(); return () => skyTex.dispose(); }, [scene, skyTex]);
  useEffect(() => {
    // retrato: afasta a câmera para enquadrar o estádio (fov vertical fixo)
    const aspect = size.width / Math.max(1, size.height); const f = Math.min(2.2, Math.max(1, 0.85 / aspect));
    const t = new THREE.Vector3(...cfg.camera.map.target);
    mapCam.current.pos.copy(new THREE.Vector3(...cfg.camera.map.position).sub(t).multiplyScalar(f).add(t));
    cam.position.copy(mapCam.current.pos); cam.fov = cfg.camera.map.fov; cam.near = 0.1; cam.far = 700; cam.updateProjectionMatrix();
    controls.current?.target.copy(mapCam.current.target); controls.current?.update();
  }, [cfg, cam, size.width, size.height]);

  const seatSector = p.selection ? cfg.sectors.find((s) => s.id === p.selection!.sectorId)! : null;
  const baseOrientation = (e: THREE.Vector3) => {
    const yaw = Math.atan2(-(0 - e.x), -(0 - e.z)); return { yaw, pitch: -0.1 };
  };
  const applyLook = (q: THREE.Quaternion, e: THREE.Vector3, yaw = look.current.yaw, pitch = look.current.pitch) => {
    const b = baseOrientation(e); return q.setFromEuler(new THREE.Euler(b.pitch + pitch, b.yaw + yaw, 0, 'YXZ'));
  };

  // transições de câmera (mapa <-> assento e troca de fila/cadeira)
  useEffect(() => {
    tween.current?.kill();
    const wantSeat = !!p.selection && !!seatSector;
    if (wantSeat) {
      const target = eyeFor(seatSector!, p.selection!.row, p.selection!.seat, cfg.camera.eyeHeight);
      if (modeRef.current === 'map') {
        // voo de entrada: arco acima do estádio descendo até a arquibancada
        if (controls.current) { mapCam.current.pos.copy(cam.position); mapCam.current.target.copy(controls.current.target); }
        look.current.yaw = 0; look.current.pitch = 0; look.current.fov = cfg.camera.seatFov;
        const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov;
        const q1 = applyLook(new THREE.Quaternion(), target, 0, 0);
        eye.current.copy(target); flying.current = true; p.onFlight?.(true); modeRef.current = 'seat';
        const o = { t: 0 };
        tween.current = gsap.to(o, { t: 1, duration: 2.4, ease: 'power3.inOut', onUpdate: () => {
          cam.position.lerpVectors(p0, target, o.t); cam.position.y += Math.sin(Math.PI * o.t) * 18;
          cam.quaternion.slerpQuaternions(q0, q1, o.t); cam.fov = f0 + (cfg.camera.seatFov - f0) * o.t; cam.updateProjectionMatrix();
        }, onComplete: () => { flying.current = false; p.onFlight?.(false); } });
      } else {
        flying.current = false;
        tween.current = gsap.to(eye.current, { x: target.x, y: target.y, z: target.z, duration: 0.55, ease: 'power2.inOut' });
      }
    } else if (modeRef.current === 'seat') {
      const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov;
      if (p.returnView) { mapCam.current.pos.set(...p.returnView.pos); mapCam.current.target.set(...p.returnView.target); }
      const dest = mapCam.current.pos.clone();
      const m = new THREE.Matrix4().lookAt(dest, mapCam.current.target, new THREE.Vector3(0, 1, 0));
      const q1 = new THREE.Quaternion().setFromRotationMatrix(m);
      flying.current = true; p.onFlight?.(true); modeRef.current = 'map';
      const o = { t: 0 };
      tween.current = gsap.to(o, { t: 1, duration: 2.0, ease: 'power3.inOut', onUpdate: () => {
        cam.position.lerpVectors(p0, dest, o.t); cam.position.y += Math.sin(Math.PI * o.t) * 14;
        cam.quaternion.slerpQuaternions(q0, q1, o.t); cam.fov = f0 + (cfg.camera.map.fov - f0) * o.t; cam.updateProjectionMatrix();
      }, onComplete: () => {
        flying.current = false; p.onFlight?.(false);
        if (controls.current) { controls.current.target.copy(mapCam.current.target); controls.current.update(); }
      } });
    }
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.selection?.sectorId, p.selection?.row, p.selection?.seat, p.mode]);

  // olhar em volta (arrastar) e zoom (roda) na vista do assento — mouse e toque
  useEffect(() => {
    const el = gl.domElement; let down = false, lx = 0, ly = 0;
    const pd = (e: PointerEvent) => { if (modeRef.current !== 'seat' || flying.current) return; down = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); };
    const pm = (e: PointerEvent) => { if (!down) return; const k2 = (look.current.fov / 70) * 0.004; look.current.yaw += (e.clientX - lx) * k2; look.current.pitch = Math.max(-1.2, Math.min(1.2, look.current.pitch + (e.clientY - ly) * k2)); lx = e.clientX; ly = e.clientY; };
    const pu = () => { down = false; };
    const wh = (e: WheelEvent) => { if (modeRef.current !== 'seat' || flying.current) return; e.preventDefault(); look.current.fov = Math.max(28, Math.min(95, look.current.fov + e.deltaY * 0.03)); };
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('wheel', wh, { passive: false });
    return () => { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('wheel', wh); };
  }, [gl]);

  useFrame((_, dt) => {
    // dia/noite e céu
    const d = Math.min(1, dt * 2.2); k.current.night += ((p.night ? 1 : 0) - k.current.night) * d;
    k.current.seat += ((modeRef.current === 'seat' ? 1 : 0) - k.current.seat) * Math.min(1, dt * 3);
    const n = k.current.night;
    (scene.background as THREE.Color).lerpColors(DAY_BG, NIGHT_BG, n);
    amb.current.intensity = 0.55 - 0.42 * n; hemi.current.intensity = 0.7 - 0.62 * n; sun.current.intensity = 2.2 * (1 - n);
    spots.current.forEach((s) => { if (s) s.intensity = 9 * n; });
    lampMats.current.forEach((m) => { m.emissiveIntensity = 2.6 * n; });
    const sm = sky.current.material as THREE.MeshBasicMaterial;
    sm.opacity = k.current.seat; sm.color.setRGB(1 - 0.9 * n, 1 - 0.88 * n, 1 - 0.78 * n); sky.current.visible = k.current.seat > 0.02;
    sky.current.position.copy(cam.position);
    // olhar do assento
    if (modeRef.current === 'seat' && !flying.current) {
      cam.position.copy(eye.current); applyLook(cam.quaternion, eye.current);
      if (Math.abs(cam.fov - look.current.fov) > 0.01) { cam.fov += (look.current.fov - cam.fov) * 0.3; cam.updateProjectionMatrix(); }
    }
  });

  return (
    <>
      <ambientLight ref={amb} /><hemisphereLight ref={hemi} args={['#cfe2ff', '#4a5a3a', 0.7]} />
      <directionalLight ref={sun} position={[-60, 90, 40]} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-95} shadow-camera-right={95} shadow-camera-top={95} shadow-camera-bottom={-95} shadow-camera-far={300} shadow-bias={-0.0004} />
      {cfg.towers.map((t, i) => (
        <spotLight key={i} ref={(r) => { spots.current[i] = r; }} position={[t.pos[0], t.height - 3, t.pos[1]]} target-position={[0, 0, 0]} angle={0.95} penumbra={0.5} decay={0} intensity={0} color="#fff3d6" />
      ))}
      <mesh ref={sky} renderOrder={-1}>
        <sphereGeometry args={[400, 32, 16]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} transparent opacity={0} depthWrite={false} fog={false} />
      </mesh>
      <Field cfg={cfg} /><Structures cfg={cfg} lampMats={lampMats} />
      {cfg.sectors.map((s) => (
        <SectorMesh key={s.id} sector={s} statusOf={p.statusOf} statusVersion={p.statusVersion} night={p.night}
          highlighted={p.highlightSector === s.id} onHover={p.onHover} onPick={p.onPick} interactive={p.mode === 'map' && !p.flying} />
      ))}
      <OrbitControls ref={controls} makeDefault enabled={p.mode === 'map' && !p.flying} enablePan={false} enableDamping dampingFactor={0.08}
        minDistance={cfg.camera.map.minDistance} maxDistance={cfg.camera.map.maxDistance * 2.2} maxPolarAngle={cfg.camera.map.maxPolar} target={cfg.camera.map.target} />
    </>
  );
}

export function StadiumCanvas(props: StadiumCanvasProps) {
  return (
    <Canvas shadows dpr={[1, Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]} gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: props.config.camera.map.fov, position: props.config.camera.map.position, near: 0.1, far: 700 }} style={{ touchAction: 'none' }}
      onPointerMissed={() => props.onHover(null)}>
      <Suspense fallback={null}><Scene {...props} /></Suspense>
    </Canvas>
  );
}

export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
