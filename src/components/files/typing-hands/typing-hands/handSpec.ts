import type { Segments, FingerLimits } from './fingerSolver';
import type { Finger, Hand } from './types';

/**
 * Hand proportions, in key units (1 unit = 19 mm). They follow an average adult
 * hand: about 190 mm from wrist to middle fingertip, fingers a little narrower
 * than the 19 mm key pitch.
 *
 * Palm frame: origin at the wrist, fingers point along -z, +y is the back of the
 * hand, +x is to the right. `inward` offsets are measured toward the thumb side,
 * so the same table serves both hands.
 */

export interface FingerSpec {
  /** Segment lengths: proximal, middle, distal (thumb: metacarpal, proximal, distal). */
  lengths: Segments;
  /** Radius at the knuckle, at each following joint, and at the tip. */
  radii: readonly [number, number, number, number];
  /** Joint position in the palm frame; x is `inward`, positive toward the thumb. */
  base: { inward: number; y: number; z: number };
  /** The fingertip joint follows the middle joint: f3 = coupling * f2. */
  coupling: number;
  limits: FingerLimits;
}

export const PALM = {
  /** Wrist to the middle-finger knuckle. */
  length: 3.7,
  width: 4.1,
  thickness: 0.85,
  /** Palm slopes down toward the fingertips. Negative rotation about x lowers the fingers. */
  pitch: -0.15,
} as const;

const FINGER_LIMITS: FingerLimits = { f1: [-0.3, 1.45], f2: [0, 1.9] };

export const FINGER_SPECS: Record<Finger, FingerSpec> = {
  index: {
    lengths: [2.1, 1.25, 1.0],
    radii: [0.42, 0.38, 0.34, 0.31],
    base: { inward: 1.58, y: 0, z: -3.55 },
    coupling: 0.66,
    limits: FINGER_LIMITS,
  },
  middle: {
    lengths: [2.3, 1.4, 1.05],
    radii: [0.43, 0.39, 0.35, 0.32],
    base: { inward: 0.53, y: 0, z: -3.7 },
    coupling: 0.66,
    limits: FINGER_LIMITS,
  },
  ring: {
    lengths: [2.15, 1.3, 1.0],
    radii: [0.4, 0.36, 0.33, 0.3],
    base: { inward: -0.52, y: 0, z: -3.5 },
    coupling: 0.66,
    limits: FINGER_LIMITS,
  },
  pinky: {
    lengths: [1.65, 0.95, 0.85],
    radii: [0.36, 0.32, 0.29, 0.27],
    base: { inward: -1.5, y: 0, z: -3.1 },
    coupling: 0.66,
    limits: FINGER_LIMITS,
  },
  thumb: {
    lengths: [1.5, 1.3, 1.1],
    radii: [0.52, 0.46, 0.41, 0.37],
    base: { inward: 2.0, y: -0.2, z: -0.8 },
    coupling: 0.7,
    limits: { f1: [-0.2, 1.4], f2: [0, 1.4] },
  },
};

export const FINGER_ORDER: readonly Finger[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];

/** +1 when "inward" (toward the thumb) is +x, which is the left hand. */
export const inwardSign = (hand: Hand): 1 | -1 => (hand === 'left' ? 1 : -1);
