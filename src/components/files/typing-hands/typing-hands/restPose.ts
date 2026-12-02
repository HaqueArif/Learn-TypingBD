import { solvePlanar, yawToward } from './fingerSolver';
import { FINGER_ORDER, FINGER_SPECS, PALM, inwardSign } from './handSpec';
import { HOME_KEYS, getKeyTopPosition } from './keyMap';
import type { Finger, Hand } from './types';

export interface FingerPose {
  /** Rotation about the palm's y axis, radians. 0 points the finger straight ahead (-z). */
  yaw: number;
  /** Flexion at the knuckle, middle joint and fingertip joint. Positive curls toward the keys. */
  f1: number;
  f2: number;
  f3: number;
  /** How far the fingertip joint ends up from its target, in key units. */
  error: number;
}

export interface RestPlacement {
  /** Wrist position in keyboard-local space. */
  root: [number, number, number];
  poses: Record<Finger, FingerPose>;
}

/** Wrist height above the key tops, and how far the wrist sits in front of the home row (toward the typist). */
export const WRIST_HEIGHT = 3.5;
export const WRIST_SETBACK = 5.0;

/** Thumbs hover over the space bar rather than touching it. */
export const THUMB_HOVER = 0.5;
const THUMB_TARGET_X: Record<Hand, number> = { left: -1.3, right: 0.9 };

export type Vec3 = [number, number, number];

/** Rotate about the x axis. Positive angles raise points that lie toward -z. */
export function rotateX([x, y, z]: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x, y * c - z * s, y * s + z * c];
}

/** Knuckle position in keyboard-local space for a given wrist position. */
export function knucklePosition(hand: Hand, finger: Finger, root: Vec3): Vec3 {
  const { base } = FINGER_SPECS[finger];
  const inPalm: Vec3 = [inwardSign(hand) * base.inward, base.y, base.z];
  const inRoot = rotateX(inPalm, PALM.pitch);
  return [root[0] + inRoot[0], root[1] + inRoot[1], root[2] + inRoot[2]];
}

/**
 * Pose a finger so its fingertip joint reaches `target` (keyboard-local).
 * Used for the rest pose now and for key presses in the IK phase.
 */
export function poseFingerToward(hand: Hand, finger: Finger, root: Vec3, target: Vec3): FingerPose {
  const spec = FINGER_SPECS[finger];
  const knuckle = knucklePosition(hand, finger, root);
  const deltaRoot: Vec3 = [target[0] - knuckle[0], target[1] - knuckle[1], target[2] - knuckle[2]];
  // Into the palm frame, which is the root frame tilted by the palm pitch.
  const [dx, dy, dz] = rotateX(deltaRoot, -PALM.pitch);

  const yaw = yawToward(dx, dz);
  const forward = Math.hypot(dx, dz);
  const down = -dy;
  const solution = solvePlanar(spec.lengths, spec.coupling, spec.limits, forward, down);
  return { yaw, f1: solution.f1, f2: solution.f2, f3: solution.f3, error: solution.error };
}

/** Where a fingertip joint must be to rest on (or hover over) a key. */
export function tipTargetForKey(finger: Finger, keyTop: Vec3, hover = 0): Vec3 {
  const tipRadius = FINGER_SPECS[finger].radii[3];
  return [keyTop[0], keyTop[1] + tipRadius + hover, keyTop[2]];
}

export function computeRestPlacement(hand: Hand): RestPlacement {
  const sign = inwardSign(hand);
  const home = HOME_KEYS[hand];

  const keyTops = {} as Record<Finger, Vec3>;
  for (const finger of FINGER_ORDER) {
    const top = getKeyTopPosition(home[finger]);
    if (!top) throw new Error(`Home key for ${hand} ${finger} is not on the keyboard`);
    keyTops[finger] = top;
  }

  // Center the four fingers over their home keys.
  const fingers: Finger[] = ['index', 'middle', 'ring', 'pinky'];
  const meanKeyX = fingers.reduce((sum, f) => sum + keyTops[f][0], 0) / fingers.length;
  const meanInward = fingers.reduce((sum, f) => sum + FINGER_SPECS[f].base.inward, 0) / fingers.length;
  const homeRowZ = keyTops.middle[2];

  const root: Vec3 = [meanKeyX - sign * meanInward, keyTops.middle[1] + WRIST_HEIGHT, homeRowZ + WRIST_SETBACK];

  const poses = {} as Record<Finger, FingerPose>;
  for (const finger of fingers) {
    poses[finger] = poseFingerToward(hand, finger, root, tipTargetForKey(finger, keyTops[finger]));
  }

  const spaceTop = keyTops.thumb;
  poses.thumb = poseFingerToward(
    hand,
    'thumb',
    root,
    tipTargetForKey('thumb', [THUMB_TARGET_X[hand], spaceTop[1], spaceTop[2]], THUMB_HOVER),
  );

  return { root, poses };
}
