import { useEffect, useRef } from 'react';
import type { KeyStateStore } from './KeyStateStore';
import { KEY_BY_CODE, getFingerForKey } from './keyMap';
import type { KeyPressInfo } from './types';

interface Options {
  enabled: boolean;
  store: KeyStateStore;
  preventDefault: boolean;
  onKeyPress?: (info: KeyPressInfo) => void;
}

const isMeta = (code: string) => code === 'MetaLeft' || code === 'MetaRight';

/**
 * Mirrors physical key presses onto the store. Uses `event.code`, so it follows
 * the physical key regardless of keyboard layout.
 */
export function useKeyboardEvents({ enabled, store, preventDefault, onKeyPress }: Options): void {
  const handler = useRef(onKeyPress);
  useEffect(() => {
    handler.current = onKeyPress;
  });

  useEffect(() => {
    if (!enabled) return;
    const metaTimers = new Map<string, number>();

    const onDown = (e: KeyboardEvent) => {
      if (!KEY_BY_CODE.has(e.code)) return;
      if (preventDefault) e.preventDefault();

      store.press(e.code);
      if (!e.repeat) {
        handler.current?.({ code: e.code, key: e.key, finger: getFingerForKey(e.code) });
      }

      // macOS never sends keyup for other keys while Cmd is held, so release them on a timer.
      if (e.metaKey && !isMeta(e.code)) {
        window.clearTimeout(metaTimers.get(e.code));
        metaTimers.set(
          e.code,
          window.setTimeout(() => store.release(e.code), 120),
        );
      }
    };

    const onUp = (e: KeyboardEvent) => {
      store.release(e.code);
      if (isMeta(e.code)) store.releaseAll();
    };

    // A key held while the tab loses focus never sends keyup. Let go of everything.
    const onBlur = () => store.releaseAll();

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      metaTimers.forEach((id) => window.clearTimeout(id));
      store.releaseAll();
    };
  }, [enabled, store, preventDefault]);
}
