/**
 * Planar finger solver. Pure math, no three.js, so it can be unit tested in Node.
 *
 * A finger is a three-segment chain that bends in one vertical plane. Angles are
 * flexion angles in radians, where positive means curling DOWN toward the keys:
 *
 *   f1 = knuckle (MCP), f2 = middle joint (PIP), f3 = fingertip joint (DIP)
 *
 * Segment i points `a_i` below horizontal, with a1 = f1, a2 = f1 + f2, a3 = f1 + f2 + f3.
 * The fingertip joint therefore sits at
 *
 *   forward = L1 cos a1 + L2 cos a2 + L3 cos a3
 *   down    = L1 sin a1 + L2 sin a2 + L3 sin a3
 *
 * A real fingertip joint is driven by the middle joint (f3 is roughly 2/3 of f2),
 * so f3 = coupling * f2 and only f1 and f2 are free. That leaves two unknowns for
 * two targets (forward, down), which a small grid search solves reliably.
 */

export interface FingerLimits {
  /** Knuckle flexion range. A small negative minimum allows slight hyperextension. */
  f1: readonly [min: number, max: number];
  f2: readonly [min: number, max: number];
}

export interface PlanarSolution {
  f1: number;
  f2: number;
  f3: number;
  /** Distance between the reached point and the target, in key units. */
  error: number;
}

export type Segments = readonly [number, number, number];

/** Fingertip-joint position in the finger's plane for the given flexion angles. */
export function planarTip(
  lengths: Segments,
  f1: number,
  f2: number,
  f3: number,
): { forward: number; down: number } {
  const a1 = f1;
  const a2 = f1 + f2;
  const a3 = f1 + f2 + f3;
  return {
    forward: lengths[0] * Math.cos(a1) + lengths[1] * Math.cos(a2) + lengths[2] * Math.cos(a3),
    down: lengths[0] * Math.sin(a1) + lengths[1] * Math.sin(a2) + lengths[2] * Math.sin(a3),
  };
}

/** Relaxed curl the solver leans toward when several poses reach the same point. */
const PREFERRED_F1 = 0.5;
const PREFERRED_F2 = 0.9;
const BIAS = 0.0004;

function cost(
  lengths: Segments,
  coupling: number,
  f1: number,
  f2: number,
  forward: number,
  down: number,
): number {
  const tip = planarTip(lengths, f1, f2, coupling * f2);
  const dx = tip.forward - forward;
  const dy = tip.down - down;
  return dx * dx + dy * dy + BIAS * ((f1 - PREFERRED_F1) ** 2 + (f2 - PREFERRED_F2) ** 2);
}

/**
 * Find flexion angles that put the fingertip joint at (`forward`, `down`),
 * measured from the knuckle in the finger's plane. If the point is out of
 * reach, returns the closest reachable pose and a non-zero `error`.
 */
export function solvePlanar(
  lengths: Segments,
  coupling: number,
  limits: FingerLimits,
  forward: number,
  down: number,
): PlanarSolution {
  let best1 = limits.f1[0];
  let best2 = limits.f2[0];
  let bestCost = Infinity;

  // Coarse pass over the whole range, then two finer passes around the best cell.
  const passes: Array<{ step: number; span: number }> = [
    { step: 0.025, span: Infinity },
    { step: 0.0025, span: 0.03 },
    { step: 0.00025, span: 0.003 },
  ];

  for (const { step, span } of passes) {
    const lo1 = Math.max(limits.f1[0], best1 - span);
    const hi1 = Math.min(limits.f1[1], best1 + span);
    const lo2 = Math.max(limits.f2[0], best2 - span);
    const hi2 = Math.min(limits.f2[1], best2 + span);
    const from1 = span === Infinity ? limits.f1[0] : lo1;
    const to1 = span === Infinity ? limits.f1[1] : hi1;
    const from2 = span === Infinity ? limits.f2[0] : lo2;
    const to2 = span === Infinity ? limits.f2[1] : hi2;

    for (let f1 = from1; f1 <= to1 + 1e-9; f1 += step) {
      for (let f2 = from2; f2 <= to2 + 1e-9; f2 += step) {
        const c = cost(lengths, coupling, f1, f2, forward, down);
        if (c < bestCost) {
          bestCost = c;
          best1 = f1;
          best2 = f2;
        }
      }
    }
  }

  const f3 = coupling * best2;
  const tip = planarTip(lengths, best1, best2, f3);
  return {
    f1: best1,
    f2: best2,
    f3,
    error: Math.hypot(tip.forward - forward, tip.down - down),
  };
}

/** Yaw (radians) that points a finger at a target offset (dx right, dz toward the typist) from its knuckle. */
export function yawToward(dx: number, dz: number): number {
  // A finger at yaw 0 points along -z. Yawing by psi turns it toward (-sin psi, -cos psi).
  return Math.atan2(-dx, -dz);
}
