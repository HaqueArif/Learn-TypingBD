import { useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import {
  applyPlacement,
  createHandRig,
  createHandMaterials,
  disposeHandMaterials,
  setSkinTone,
} from './HandRig';
import { computeRestPlacement } from './restPose';

interface HandsProps {
  skinTone: string;
}

/**
 * Both hands, resting on the home row. Render inside `Keyboard3D` so they share
 * the keyboard's tilt and coordinate space.
 */
export function Hands({ skinTone }: HandsProps) {
  const invalidate = useThree((s) => s.invalidate);
  const [materials] = useState(() => createHandMaterials(skinTone));

  const rigs = useMemo(
    () =>
      (['left', 'right'] as const).map((hand) => {
        const rig = createHandRig(hand, materials);
        applyPlacement(rig, computeRestPlacement(hand));
        return rig;
      }),
    [materials],
  );

  useEffect(() => {
    setSkinTone(materials, skinTone);
    invalidate();
  }, [materials, skinTone, invalidate]);

  useEffect(() => () => rigs.forEach((rig) => rig.dispose()), [rigs]);
  useEffect(() => () => disposeHandMaterials(materials), [materials]);

  return (
    <>
      {rigs.map((rig) => (
        <primitive key={rig.hand} object={rig.root} />
      ))}
    </>
  );
}
