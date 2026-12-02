import {
  Suspense,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CAMERA_PRESETS, FIT_WIDTH } from './constants';
import { Hands } from './Hands';
import { Keyboard3D } from './Keyboard3D';
import { KeyStateStore } from './KeyStateStore';
import { getFingerForKey } from './keyMap';
import { useKeyboardEvents } from './useKeyboardEvents';
import type { CameraPreset, TypingHandsHandle, TypingHandsProps } from './types';

/** Glides the camera to the chosen preset, widening the view on narrow screens so the whole board fits. */
function CameraRig({ preset }: { preset: CameraPreset }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const look = useRef(new THREE.Vector3());
  const settled = useRef(false);
  const initialised = useRef(false);

  const goal = useMemo(() => {
    const p = CAMERA_PRESETS[preset];
    const target = new THREE.Vector3(...p.target);
    const offset = new THREE.Vector3(...p.position).sub(target);
    const visibleWidth = 2 * Math.tan(THREE.MathUtils.degToRad(p.fov) / 2) * offset.length() * aspect;
    const fit = Math.max(1, FIT_WIDTH / visibleWidth);
    return { target, position: target.clone().add(offset.multiplyScalar(fit)), fov: p.fov };
  }, [preset, aspect]);

  useEffect(() => {
    if (!initialised.current) {
      // First mount: snap into place instead of animating from the default camera.
      camera.position.copy(goal.position);
      camera.fov = goal.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(goal.target);
      look.current.copy(goal.target);
      initialised.current = true;
      settled.current = true;
    } else {
      settled.current = false;
    }
    invalidate();
  }, [goal, camera, invalidate]);

  useFrame((_, delta) => {
    if (settled.current) return;
    const dt = Math.min(delta, 0.05);
    const k = 5;
    const damp = THREE.MathUtils.damp;

    camera.position.set(
      damp(camera.position.x, goal.position.x, k, dt),
      damp(camera.position.y, goal.position.y, k, dt),
      damp(camera.position.z, goal.position.z, k, dt),
    );
    look.current.set(
      damp(look.current.x, goal.target.x, k, dt),
      damp(look.current.y, goal.target.y, k, dt),
      damp(look.current.z, goal.target.z, k, dt),
    );
    camera.fov = damp(camera.fov, goal.fov, k, dt);
    camera.updateProjectionMatrix();
    camera.lookAt(look.current);

    const error =
      camera.position.distanceTo(goal.position) +
      look.current.distanceTo(goal.target) +
      Math.abs(camera.fov - goal.fov);

    if (error < 0.002) {
      camera.position.copy(goal.position);
      look.current.copy(goal.target);
      camera.fov = goal.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(goal.target);
      settled.current = true;
    } else {
      invalidate();
    }
  });

  return null;
}

/**
 * Lighting needs no network: the environment map is built from procedural
 * light panels rather than a downloaded HDRI.
 */
function Lighting() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 10, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 8, 0]}
          rotation-x={Math.PI / 2}
          scale={[14, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ffe7cf"
          position={[-9, 3, 4]}
          rotation-y={Math.PI / 2}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#cfe3ff"
          position={[9, 3, 2]}
          rotation-y={-Math.PI / 2}
          scale={[8, 4, 1]}
        />
      </Environment>
    </>
  );
}

export const TypingHands = forwardRef<TypingHandsHandle, TypingHandsProps>(function TypingHands(
  {
    targetKey = null,
    showFingerZones = true,
    cameraPreset = 'angled',
    showHands = true,
    skinTone = '#d9a183',
    listenToKeyboard = true,
    preventDefault = false,
    fontUrl,
    onKeyPress,
    className,
    style,
  },
  ref,
) {
  const store = useMemo(() => new KeyStateStore(), []);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    store.setHighlight(targetKey ?? null);
  }, [store, targetKey]);

  useKeyboardEvents({ enabled: listenToKeyboard, store, preventDefault, onKeyPress });

  useImperativeHandle(
    ref,
    (): TypingHandsHandle => ({
      press: (code) => store.press(code),
      release: (code) => store.release(code),
      tap: (code, holdMs = 90) => {
        store.press(code);
        const id = window.setTimeout(() => {
          timers.current.delete(id);
          store.release(code);
        }, holdMs);
        timers.current.add(id);
      },
      releaseAll: () => store.releaseAll(),
      highlight: (code) => store.setHighlight(code),
      flash: (code, kind) => store.flash(code, kind),
      getFinger: (code) => getFingerForKey(code),
    }),
    [store],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  const initial = CAMERA_PRESETS[cameraPreset];

  return (
    <div
      className={className}
      style={{ width: '100%', height: '100%', minHeight: 280, ...style }}
      role="img"
      aria-label="3D keyboard that shows which finger presses each key"
    >
      <Canvas
        frameloop="demand"
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ fov: initial.fov, position: initial.position, near: 0.1, far: 100 }}
      >
        <Suspense fallback={null}>
          <CameraRig preset={cameraPreset} />
          <Lighting />
          <Keyboard3D store={store} showFingerZones={showFingerZones} fontUrl={fontUrl}>
            {showHands && <Hands skinTone={skinTone} />}
          </Keyboard3D>
          {/* Baked once, so it holds the keyboard but not the hands. Use frames={Infinity} once the hands move (Phase 3). */}
          <ContactShadows
            position={[0, -0.62, 0]}
            opacity={0.5}
            scale={30}
            blur={2.5}
            far={3}
            resolution={512}
            frames={1}
          />
        </Suspense>
      </Canvas>
    </div>
  );
});
