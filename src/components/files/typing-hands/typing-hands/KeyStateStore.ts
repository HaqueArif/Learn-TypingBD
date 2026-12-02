import { KEYS, KEY_BY_CODE } from './keyMap';
import type { FlashKind, KeyCode } from './types';

export interface KeyState {
  /** 1 while the key is held down, 0 otherwise. */
  target: number;
  /** Current animated depth, 0 (resting) to 1 (fully pressed). */
  value: number;
  flashKind: FlashKind | null;
  /** performance.now() timestamp when the flash started. */
  flashStart: number;
}

const newState = (): KeyState => ({ target: 0, value: 0, flashKind: null, flashStart: 0 });

/**
 * Key state lives outside React state on purpose: the 3D scene reads it every
 * frame, so a key press never triggers a React re-render.
 *
 * The canvas runs with frameloop="demand". `Keyboard3D` registers `invalidate`
 * through `setWake`, and every mutation below wakes the render loop.
 */
export class KeyStateStore {
  private readonly states = new Map<KeyCode, KeyState>();
  private wake: (() => void) | null = null;

  /** The key currently pulsing as "press this next". */
  highlighted: KeyCode | null = null;

  constructor() {
    for (const key of KEYS) this.states.set(key.code, newState());
  }

  setWake(fn: (() => void) | null): void {
    this.wake = fn;
  }

  get(code: KeyCode): KeyState {
    let state = this.states.get(code);
    if (!state) {
      state = newState();
      this.states.set(code, state);
    }
    return state;
  }

  press(code: KeyCode): void {
    if (!KEY_BY_CODE.has(code)) return;
    this.get(code).target = 1;
    this.wake?.();
  }

  release(code: KeyCode): void {
    if (!KEY_BY_CODE.has(code)) return;
    this.get(code).target = 0;
    this.wake?.();
  }

  releaseAll(): void {
    for (const state of this.states.values()) state.target = 0;
    this.wake?.();
  }

  setHighlight(code: KeyCode | null): void {
    this.highlighted = code && KEY_BY_CODE.has(code) ? code : null;
    this.wake?.();
  }

  flash(code: KeyCode, kind: FlashKind): void {
    if (!KEY_BY_CODE.has(code)) return;
    const state = this.get(code);
    state.flashKind = kind;
    state.flashStart = performance.now();
    this.wake?.();
  }

  isPressed(code: KeyCode): boolean {
    return this.get(code).target === 1;
  }
}
