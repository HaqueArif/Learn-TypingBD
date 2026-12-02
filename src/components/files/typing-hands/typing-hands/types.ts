import type { CSSProperties } from 'react';

/** A physical key, named the way `KeyboardEvent.code` names it (e.g. "KeyF", "Space"). */
export type KeyCode = string;

export type Hand = 'left' | 'right';
export type Finger = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';

export interface FingerAssignment {
  hand: Hand;
  finger: Finger;
}

export type CameraPreset = 'angled' | 'top' | 'behind';
export type FlashKind = 'correct' | 'wrong';

export interface KeyPressInfo {
  /** `KeyboardEvent.code` of the key that went down. */
  code: KeyCode;
  /** `KeyboardEvent.key`, i.e. the character produced (layout and Shift aware). */
  key: string;
  /** The finger a touch typist uses for this key, or null if the key is not on the board. */
  finger: FingerAssignment | null;
}

/** Imperative API for lesson code: `const hands = useRef<TypingHandsHandle>(null)`. */
export interface TypingHandsHandle {
  /** Push a key down and hold it until `release` is called. */
  press(code: KeyCode): void;
  release(code: KeyCode): void;
  /** Press, then release after `holdMs` (default 90). */
  tap(code: KeyCode, holdMs?: number): void;
  releaseAll(): void;
  /** Pulse a key to show what to press next. Pass null to clear. */
  highlight(code: KeyCode | null): void;
  /** Briefly flash a key green (correct) or red (wrong). */
  flash(code: KeyCode, kind: FlashKind): void;
  /** Which finger types this key. Space defaults to the right thumb. */
  getFinger(code: KeyCode): FingerAssignment | null;
}

export interface TypingHandsProps {
  /** Key to highlight as the next key to press (same as `handle.highlight`). */
  targetKey?: KeyCode | null;
  /** Tint keycaps by the finger that presses them. Default true. */
  showFingerZones?: boolean;
  cameraPreset?: CameraPreset;
  /** Show the two hands. Default true. */
  showHands?: boolean;
  /** Skin color as a CSS color. Default a medium tone. */
  skinTone?: string;
  /** Mirror real key presses on the 3D keyboard. Default true. */
  listenToKeyboard?: boolean;
  /** Call preventDefault() on keys that exist on the 3D keyboard. Default false. */
  preventDefault?: boolean;
  /** URL of a .ttf/.otf/.woff font for keycap legends. Defaults to troika's built-in font (loaded from a CDN). */
  fontUrl?: string;
  /** Fires once per physical key press (not on auto-repeat). */
  onKeyPress?: (info: KeyPressInfo) => void;
  className?: string;
  style?: CSSProperties;
}
