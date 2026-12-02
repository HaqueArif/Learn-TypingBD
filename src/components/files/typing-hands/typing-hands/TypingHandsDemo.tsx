import { Suspense, useCallback, useRef, useState } from 'react';
import {
  TypingHandsLazy,
  getFingerForKey,
  keyForChar,
  type KeyPressInfo,
  type TypingHandsHandle,
} from './index';

const DRILL = 'asdfjkl;'.split('');

/**
 * Minimal lesson: highlights the next key, flashes green on a hit and red on a miss.
 * Mount it anywhere and focus the page, then type.
 */
export function TypingHandsDemo() {
  const hands = useRef<TypingHandsHandle>(null);
  const [step, setStep] = useState(0);

  const char = DRILL[step % DRILL.length] ?? 'a';
  const target = keyForChar(char)?.code ?? null;
  const finger = target ? getFingerForKey(target) : null;

  const handleKeyPress = useCallback(
    (info: KeyPressInfo) => {
      // Ignore bare modifiers so Shift or Ctrl never counts as a miss.
      if (/^(Shift|Control|Alt|Meta)/.test(info.code)) return;

      if (info.code === target) {
        hands.current?.flash(info.code, 'correct');
        setStep((s) => s + 1);
      } else {
        hands.current?.flash(info.code, 'wrong');
      }
    },
    [target],
  );

  return (
    <section style={{ display: 'grid', gap: 12, maxWidth: 960, margin: '0 auto' }}>
      <p aria-live="polite" style={{ margin: 0, fontSize: 18 }}>
        Type <strong>{char}</strong>
        {finger ? ` with your ${finger.hand} ${finger.finger}` : ''}
      </p>

      <div style={{ height: 420, borderRadius: 12, background: '#0e1014' }}>
        <Suspense fallback={<p style={{ color: '#8e95a3', padding: 16 }}>Loading keyboard...</p>}>
          <TypingHandsLazy
            ref={hands}
            targetKey={target}
            cameraPreset="angled"
            showFingerZones
            onKeyPress={handleKeyPress}
          />
        </Suspense>
      </div>
    </section>
  );
}
