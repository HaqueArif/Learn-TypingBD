import { lazy } from 'react';

/** Wrap in <Suspense fallback={...}> and show your 2D hand guide as the fallback. */
export const TypingHandsLazy = lazy(() =>
  import('./TypingHands').then((m) => ({ default: m.TypingHands })),
);
