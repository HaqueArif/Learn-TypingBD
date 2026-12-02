import type { CameraPreset, Finger } from './types';

/* All lengths are in key units: one standard key pitch (19 mm) = 1. */

export const KEY_PITCH = 1;
export const KEY_GAP = 0.07;
export const CAP_HEIGHT = 0.6;
export const CAP_RADIUS = 0.1;

/** Top surface of the keyboard plate. Keycaps sink into it when pressed. */
export const PLATE_TOP_Y = 0.3;
export const CAP_BOTTOM_REST_Y = 0.2;
export const CAP_CENTER_REST_Y = CAP_BOTTOM_REST_Y + CAP_HEIGHT / 2;
/** Height of a resting keycap's top face. Fingertip IK targets (phase 3) aim here. */
export const CAP_TOP_REST_Y = CAP_BOTTOM_REST_Y + CAP_HEIGHT;
export const KEY_TRAVEL = 0.2;

/** The rear of the keyboard is raised by this angle, in radians. */
export const KEYBOARD_TILT = 0.1;

/** Damping rates: higher is snappier. Keys go down fast and spring back a little slower. */
export const PRESS_LAMBDA = 38;
export const RELEASE_LAMBDA = 16;
export const FLASH_MS = 520;

/** The camera backs off on narrow screens until at least this much width is visible. */
export const FIT_WIDTH = 17.5;

export const CAMERA_PRESETS: Record<
  CameraPreset,
  { position: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  angled: { position: [0, 11, 14.5], target: [0, 1.2, 2.2], fov: 32 },
  top: { position: [0, 18, 3.5], target: [0, 0, 2.2], fov: 32 },
  behind: { position: [0, 8, 17], target: [0, 1.5, 0], fov: 32 },
};

/** The same finger gets the same color on both hands. */
export const FINGER_COLORS: Record<Finger, string> = {
  pinky: '#a77bd6',
  ring: '#5b9bd5',
  middle: '#52b69a',
  index: '#d9a441',
  thumb: '#8b93a1',
};

export const COLORS = {
  keycap: '#2c2f36',
  keycapMod: '#23262c',
  legend: '#e9ecf1',
  legendDim: '#8e95a3',
  caseBody: '#15171b',
  press: '#ffffff',
  target: '#f2b84b',
  correct: '#3fcf8e',
  wrong: '#ff5a5f',
} as const;
