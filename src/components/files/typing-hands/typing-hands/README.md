# typing-hands (Phases 1 and 2)

A 3D keyboard with hands for typing lessons, built with React, TypeScript and React Three Fiber. Phase 1 is the keyboard, key press animation and key-to-finger mapping. Phase 2 adds two jointed hands resting on the home row. Phase 3 will make the fingers reach and press keys.

## Status

The rendering code (anything that imports three.js or React) was written without being able to install packages, so it has **not been compiled or run**. Expect to fix a small type or version issue on first run, and send me the error text if you hit one.

The hand math was tested in Node: the finger solver, rest pose and joint order. A forward-kinematics check puts all ten fingertip joints within 0.0004 key units of their targets. How the hands look on screen is untested, so proportions, wrist height and camera framing may need tuning.

## Install

```bash
npm install three @react-three/fiber @react-three/drei
npm install -D @types/three
```

Works with React 18 or 19 (use `@react-three/fiber` 8 with React 18, 9 with React 19, and the matching `@react-three/drei`). Copy this folder to `src/typing-hands/`.

## Use

```tsx
import { Suspense, useRef } from 'react';
import { TypingHandsLazy, type TypingHandsHandle } from './typing-hands';

export function Lesson() {
  const hands = useRef<TypingHandsHandle>(null);

  return (
    <div style={{ height: 420 }}>
      <Suspense fallback={<YourTwoDimensionalGuide />}>
        <TypingHandsLazy
          ref={hands}
          targetKey="KeyF"
          onKeyPress={({ code, finger }) => {
            hands.current?.flash(code, code === 'KeyF' ? 'correct' : 'wrong');
          }}
        />
      </Suspense>
    </div>
  );
}
```

`TypingHandsDemo.tsx` is a complete working drill. The component fills its parent, so give the parent a height.

## API

Props:

| Prop | Default | What it does |
| --- | --- | --- |
| `targetKey` | `null` | Pulses this key (`event.code`) as the next key to press |
| `showFingerZones` | `true` | Tints keycaps by finger; the same finger has the same color on both hands |
| `showHands` | `true` | Shows the two hands |
| `skinTone` | `'#d9a183'` | Skin color as any CSS color |
| `cameraPreset` | `'angled'` | `'angled'`, `'top'` or `'behind'`; the camera glides between them |
| `listenToKeyboard` | `true` | Mirrors real key presses |
| `preventDefault` | `false` | Blocks default browser behavior for keys on the board |
| `fontUrl` | built-in | `.ttf`, `.otf` or `.woff` for legends (not `.woff2`); self-host to avoid the CDN fetch |
| `onKeyPress` | none | Fires once per press with `{ code, key, finger }` |

Handle (via `ref`): `press`, `release`, `tap`, `releaseAll`, `highlight`, `flash('correct' | 'wrong')`, `getFinger`.

Helpers (from `index.ts`, no three.js): `getFingerForKey(code)`, `getShiftFingerFor(code)`, `keyForChar('A')` (returns the key and whether Shift is needed), `getKeyTopPosition(code)`, `HOME_KEYS`.

## Files

| File | Role |
| --- | --- |
| `keyMap.ts` | ANSI layout, finger assignment, character lookup |
| `constants.ts` | Key dimensions, travel, camera presets, colors |
| `KeyStateStore.ts` | Per-key press and flash state, kept outside React state |
| `Keyboard3D.tsx` | Keycaps, legends, press animation, glow |
| `HandRig.ts` | Builds one hand: palm, forearm, five jointed fingers, nails; pose API |
| `Hands.tsx` | Builds both hands and places them on the home row |
| `handSpec.ts` | Finger lengths, radii, joint positions, joint limits |
| `fingerSolver.ts` | Pure-math planar finger solver, no three.js |
| `restPose.ts` | Home-row placement and `poseFingerToward` for any key |
| `TypingHands.tsx` | Canvas, camera rig, lighting, imperative handle |
| `useKeyboardEvents.ts` | Real keyboard to 3D keys, with stuck-key protection |
| `lazy.ts`, `index.ts` | Lazy loading and light exports |
| `TypingHandsDemo.tsx` | Example drill |

## Design notes

- **Physical keys, not characters.** Everything uses `event.code`, so it works on any keyboard layout. The legends show US QWERTY.
- **No re-renders per key press.** State lives in `KeyStateStore` and the scene reads it every frame.
- **Renders only when something moves.** `frameloop="demand"` keeps the GPU idle between key presses. A highlighted key keeps pulsing, so it renders continuously while one is set.
- **Stuck keys.** Keys release on window blur, and on a timer when Cmd is held on macOS, where the browser drops keyup events.
- **Offline lighting.** Reflections come from procedural light panels, so there is no HDRI download.

## The hands

- **Skeleton:** each finger has a knuckle, middle joint and fingertip joint, plus a tip marker. The thumb uses the same three-joint chain. Joints are plain three.js groups, so posing a finger is just rotation.
- **Proportions** are an average adult hand in key units (1 unit = 19 mm). They live in `handSpec.ts`, so you can make the hands bigger, smaller or stubbier in one place.
- **Rest pose** comes from the solver, not hand-picked angles: each fingertip is placed on its home key (A S D F and J K L ;) and the thumbs hover over Space.
- **Tuning knobs:** `WRIST_HEIGHT` and `WRIST_SETBACK` in `restPose.ts` set how high and how far back the wrists sit, and `PALM.pitch` in `handSpec.ts` tilts the palm.
- **Posture:** the fingers curl about 130 degrees in total, which is the curved-finger posture lessons teach. The kinematics force this at this wrist height; a lower wrist needs a longer reach than the fingers have.
- **Left and right** share one description, mirrored with an `inward` sign, so there is no negative scaling.

## Next

- Phase 3: reach and press. `poseFingerToward(hand, finger, root, target)` already solves any key, so this phase adds the animation: smooth reaches, the press dip, hand shift for far keys, and returning home
- Phase 4: skin material and polish; flip `ContactShadows` to `frames={Infinity}` once the hands move
