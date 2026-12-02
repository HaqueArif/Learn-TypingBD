import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CAP_CENTER_REST_Y,
  CAP_HEIGHT,
  CAP_RADIUS,
  COLORS,
  FINGER_COLORS,
  FLASH_MS,
  KEY_GAP,
  KEY_PITCH,
  KEY_TRAVEL,
  KEYBOARD_TILT,
  PLATE_TOP_Y,
  PRESS_LAMBDA,
  RELEASE_LAMBDA,
} from './constants';
import type { KeyStateStore } from './KeyStateStore';
import { KEYBOARD_DEPTH, KEYBOARD_WIDTH, KEYS, getFingerForKey, type KeyDef } from './keyMap';

const GLOW = {
  press: new THREE.Color(COLORS.press),
  target: new THREE.Color(COLORS.target),
  correct: new THREE.Color(COLORS.correct),
  wrong: new THREE.Color(COLORS.wrong),
};

const LEGEND_Y = CAP_HEIGHT / 2 + 0.004;
const ROTATE_FLAT: [number, number, number] = [-Math.PI / 2, 0, 0];

interface KeyCapProps {
  def: KeyDef;
  store: KeyStateStore;
  showFingerZones: boolean;
  fontUrl?: string;
}

const KeyCap = memo(function KeyCap({ def, store, showFingerZones, fontUrl }: KeyCapProps) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  const state = store.get(def.code);

  const position = useMemo<[number, number, number]>(
    () => [def.cx, CAP_CENTER_REST_Y, def.cz],
    [def.cx, def.cz],
  );

  const capColor = useMemo(() => {
    const color = new THREE.Color(def.label.length > 1 ? COLORS.keycapMod : COLORS.keycap);
    const finger = getFingerForKey(def.code);
    if (showFingerZones && finger) color.lerp(new THREE.Color(FINGER_COLORS[finger.finger]), 0.32);
    return color;
  }, [def.code, def.label, showFingerZones]);

  useFrame((_, delta) => {
    const g = group.current;
    const m = material.current;
    if (!g || !m) return;

    // Depth: fast on the way down, slightly slower spring back up.
    const dt = Math.min(delta, 0.05);
    const lambda = state.target > state.value ? PRESS_LAMBDA : RELEASE_LAMBDA;
    state.value = THREE.MathUtils.damp(state.value, state.target, lambda, dt);
    if (Math.abs(state.value - state.target) < 0.002) state.value = state.target;
    g.position.y = CAP_CENTER_REST_Y - state.value * KEY_TRAVEL;

    // Glow: a faint sheen while held, a pulse for the target key, a fade-out flash for feedback.
    const now = performance.now();
    let animating = state.value !== state.target;
    let glow = 0.12 * state.value;
    let color = GLOW.press;

    if (store.highlighted === def.code) {
      glow = Math.max(glow, 0.35 + 0.2 * Math.sin(now / 240));
      color = GLOW.target;
      animating = true;
    }

    if (state.flashKind) {
      const t = (now - state.flashStart) / FLASH_MS;
      if (t >= 1) {
        state.flashKind = null;
      } else {
        glow = Math.max(glow, Math.pow(1 - t, 1.5));
        color = GLOW[state.flashKind];
        animating = true;
      }
    }

    m.emissive.copy(color);
    m.emissiveIntensity = glow;

    // frameloop="demand": keep rendering only while something is moving.
    if (animating) invalidate();
  });

  const isWord = def.label.length > 1;
  const hasShift = Boolean(def.shiftLabel);
  const isHomeBump = def.code === 'KeyF' || def.code === 'KeyJ';

  return (
    <group ref={group} position={position}>
      <RoundedBox
        args={[def.width - KEY_GAP, CAP_HEIGHT, KEY_PITCH - KEY_GAP]}
        radius={CAP_RADIUS}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial ref={material} color={capColor} roughness={0.55} metalness={0.05} />
      </RoundedBox>

      {def.label !== '' && (
        <Text
          position={[0, LEGEND_Y, hasShift ? 0.14 : 0]}
          rotation={ROTATE_FLAT}
          fontSize={isWord ? 0.17 : 0.3}
          color={COLORS.legend}
          anchorX="center"
          anchorY="middle"
          font={fontUrl}
        >
          {def.label}
        </Text>
      )}

      {def.shiftLabel && (
        <Text
          position={[0, LEGEND_Y, -0.16]}
          rotation={ROTATE_FLAT}
          fontSize={0.2}
          color={COLORS.legendDim}
          anchorX="center"
          anchorY="middle"
          font={fontUrl}
        >
          {def.shiftLabel}
        </Text>
      )}

      {isHomeBump && (
        <RoundedBox
          args={[0.3, 0.04, 0.05]}
          radius={0.018}
          smoothness={3}
          position={[0, CAP_HEIGHT / 2 + 0.005, 0.32]}
        >
          <meshStandardMaterial color={COLORS.legendDim} roughness={0.5} />
        </RoundedBox>
      )}
    </group>
  );
});

interface Keyboard3DProps {
  store: KeyStateStore;
  showFingerZones: boolean;
  fontUrl?: string;
  /** Rendered inside the tilted keyboard group, e.g. the hands. */
  children?: ReactNode;
}

/** The keyboard in keyboard-local space: origin at its center, +x right, +z toward the typist. */
export function Keyboard3D({ store, showFingerZones, fontUrl, children }: Keyboard3DProps) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    store.setWake(invalidate);
    invalidate();
    return () => store.setWake(null);
  }, [store, invalidate]);

  return (
    <group rotation={[KEYBOARD_TILT, 0, 0]}>
      <RoundedBox
        args={[KEYBOARD_WIDTH + 0.9, 0.5, KEYBOARD_DEPTH + 0.9]}
        radius={0.2}
        smoothness={4}
        position={[0, PLATE_TOP_Y - 0.25, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={COLORS.caseBody} roughness={0.5} metalness={0.2} />
      </RoundedBox>

      {KEYS.map((def) => (
        <KeyCap
          key={def.code}
          def={def}
          store={store}
          showFingerZones={showFingerZones}
          fontUrl={fontUrl}
        />
      ))}

      {children}
    </group>
  );
}
