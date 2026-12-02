/**
 * Light entry point: types, key map and constants only, no three.js.
 * `TypingHandsLazy` pulls the 3D code in on first render, so it stays out of
 * your main bundle. Import `./TypingHands` directly if you don't want lazy loading.
 */
export * from './types';
export * from './constants';
export {
  KEYS,
  KEY_BY_CODE,
  KEYBOARD_WIDTH,
  KEYBOARD_DEPTH,
  HOME_KEYS,
  getFingerForKey,
  getShiftFingerFor,
  getKeyTopPosition,
  keyForChar,
  type KeyDef,
} from './keyMap';
export * from './fingerSolver';
export { FINGER_SPECS, PALM } from './handSpec';
export {
  computeRestPlacement,
  poseFingerToward,
  tipTargetForKey,
  type FingerPose,
  type RestPlacement,
} from './restPose';
export { TypingHandsLazy } from './lazy';
