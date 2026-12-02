import { CAP_TOP_REST_Y } from './constants';
import type { Finger, FingerAssignment, Hand, KeyCode } from './types';

/* -------------------------------------------------------------------------- */
/* Layout: ANSI US QWERTY, 15 key units wide, 5 rows deep                      */
/* -------------------------------------------------------------------------- */

type Spec = readonly [code: string, label: string, width?: number, shifted?: string];

const letters = (s: string): Spec[] => [...s].map((ch) => [`Key${ch}`, ch] as const);

const ROWS: Spec[][] = [
  [
    ['Backquote', '`', 1, '~'],
    ['Digit1', '1', 1, '!'],
    ['Digit2', '2', 1, '@'],
    ['Digit3', '3', 1, '#'],
    ['Digit4', '4', 1, '$'],
    ['Digit5', '5', 1, '%'],
    ['Digit6', '6', 1, '^'],
    ['Digit7', '7', 1, '&'],
    ['Digit8', '8', 1, '*'],
    ['Digit9', '9', 1, '('],
    ['Digit0', '0', 1, ')'],
    ['Minus', '-', 1, '_'],
    ['Equal', '=', 1, '+'],
    ['Backspace', 'Backspace', 2],
  ],
  [
    ['Tab', 'Tab', 1.5],
    ...letters('QWERTYUIOP'),
    ['BracketLeft', '[', 1, '{'],
    ['BracketRight', ']', 1, '}'],
    ['Backslash', '\\', 1.5, '|'],
  ],
  [
    ['CapsLock', 'Caps', 1.75],
    ...letters('ASDFGHJKL'),
    ['Semicolon', ';', 1, ':'],
    ['Quote', "'", 1, '"'],
    ['Enter', 'Enter', 2.25],
  ],
  [
    ['ShiftLeft', 'Shift', 2.25],
    ...letters('ZXCVBNM'),
    ['Comma', ',', 1, '<'],
    ['Period', '.', 1, '>'],
    ['Slash', '/', 1, '?'],
    ['ShiftRight', 'Shift', 2.75],
  ],
  [
    ['ControlLeft', 'Ctrl', 1.25],
    ['MetaLeft', 'Win', 1.25],
    ['AltLeft', 'Alt', 1.25],
    ['Space', '', 6.25],
    ['AltRight', 'Alt', 1.25],
    ['MetaRight', 'Win', 1.25],
    ['ContextMenu', 'Menu', 1.25],
    ['ControlRight', 'Ctrl', 1.25],
  ],
];

export interface KeyDef {
  code: KeyCode;
  /** Main legend. Empty for the space bar. */
  label: string;
  /** Legend printed above the main one (what Shift produces). */
  shiftLabel?: string;
  row: number;
  /** Width in key units. */
  width: number;
  /** Key center, keyboard-local, in key units. Origin is the keyboard's center; +x right, +z toward the typist. */
  cx: number;
  cz: number;
}

export const KEYBOARD_WIDTH = Math.max(
  ...ROWS.map((row) => row.reduce((sum, spec) => sum + (spec[2] ?? 1), 0)),
);
export const KEYBOARD_DEPTH = ROWS.length;

export const KEYS: readonly KeyDef[] = ROWS.flatMap((row, r) => {
  let x = 0;
  return row.map(([code, label, width = 1, shiftLabel]) => {
    const def: KeyDef = {
      code,
      label,
      shiftLabel,
      row: r,
      width,
      cx: x + width / 2 - KEYBOARD_WIDTH / 2,
      cz: r - (ROWS.length - 1) / 2,
    };
    x += width;
    return def;
  });
});

export const KEY_BY_CODE: ReadonlyMap<KeyCode, KeyDef> = new Map(KEYS.map((k) => [k.code, k]));

/**
 * Top-center of a resting keycap in keyboard-local space (before the keyboard's tilt).
 * The hand rig uses this as the fingertip target.
 */
export function getKeyTopPosition(code: KeyCode): [number, number, number] | null {
  const key = KEY_BY_CODE.get(code);
  return key ? [key.cx, CAP_TOP_REST_Y, key.cz] : null;
}

/* -------------------------------------------------------------------------- */
/* Touch-typing finger assignment                                              */
/* -------------------------------------------------------------------------- */

const FINGER_KEYS: ReadonlyArray<readonly [Hand, Finger, readonly KeyCode[]]> = [
  ['left', 'pinky', ['Backquote', 'Digit1', 'Tab', 'KeyQ', 'CapsLock', 'KeyA', 'ShiftLeft', 'KeyZ', 'ControlLeft']],
  ['left', 'ring', ['Digit2', 'KeyW', 'KeyS', 'KeyX']],
  ['left', 'middle', ['Digit3', 'KeyE', 'KeyD', 'KeyC']],
  ['left', 'index', ['Digit4', 'Digit5', 'KeyR', 'KeyT', 'KeyF', 'KeyG', 'KeyV', 'KeyB']],
  ['left', 'thumb', ['MetaLeft', 'AltLeft']],
  ['right', 'thumb', ['Space', 'AltRight', 'MetaRight']],
  ['right', 'index', ['Digit6', 'Digit7', 'KeyY', 'KeyU', 'KeyH', 'KeyJ', 'KeyN', 'KeyM']],
  ['right', 'middle', ['Digit8', 'KeyI', 'KeyK', 'Comma']],
  ['right', 'ring', ['Digit9', 'KeyO', 'KeyL', 'Period']],
  [
    'right',
    'pinky',
    [
      'Digit0', 'Minus', 'Equal', 'Backspace', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash',
      'Semicolon', 'Quote', 'Enter', 'Slash', 'ShiftRight', 'ContextMenu', 'ControlRight',
    ],
  ],
];

const FINGER_BY_CODE = new Map<KeyCode, FingerAssignment>();
for (const [hand, finger, codes] of FINGER_KEYS) {
  for (const code of codes) FINGER_BY_CODE.set(code, { hand, finger });
}

/**
 * The finger a touch typist uses for a key. Space is pressed by either thumb,
 * so `spaceThumb` picks which one (default right).
 */
export function getFingerForKey(code: KeyCode, spaceThumb: Hand = 'right'): FingerAssignment | null {
  if (code === 'Space') return { hand: spaceThumb, finger: 'thumb' };
  return FINGER_BY_CODE.get(code) ?? null;
}

/** Rest position of each finger on the home row. Thumbs hover over Space. */
export const HOME_KEYS: Record<Hand, Record<Finger, KeyCode>> = {
  left: { pinky: 'KeyA', ring: 'KeyS', middle: 'KeyD', index: 'KeyF', thumb: 'Space' },
  right: { index: 'KeyJ', middle: 'KeyK', ring: 'KeyL', pinky: 'Semicolon', thumb: 'Space' },
};

/** Shift is pressed with the pinky of the hand that is NOT typing the character. */
export function getShiftFingerFor(code: KeyCode): FingerAssignment | null {
  const typing = getFingerForKey(code);
  if (!typing) return null;
  return { hand: typing.hand === 'left' ? 'right' : 'left', finger: 'pinky' };
}

/* -------------------------------------------------------------------------- */
/* Character -> key, for lessons that work in text rather than key codes       */
/* -------------------------------------------------------------------------- */

const CHAR_TO_KEY = new Map<string, { code: KeyCode; needsShift: boolean }>();
for (const k of KEYS) {
  if (k.label.length === 1) {
    const isLetter = /^[A-Z]$/.test(k.label);
    CHAR_TO_KEY.set(isLetter ? k.label.toLowerCase() : k.label, { code: k.code, needsShift: false });
    if (isLetter) CHAR_TO_KEY.set(k.label, { code: k.code, needsShift: true });
  }
  if (k.shiftLabel) CHAR_TO_KEY.set(k.shiftLabel, { code: k.code, needsShift: true });
}
CHAR_TO_KEY.set(' ', { code: 'Space', needsShift: false });

/** Which key (and whether Shift) types this character on a US layout. */
export function keyForChar(ch: string): { code: KeyCode; needsShift: boolean } | null {
  return CHAR_TO_KEY.get(ch) ?? null;
}
