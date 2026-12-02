import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FINGER_ORDER, FINGER_SPECS, PALM, inwardSign } from './handSpec';
import type { FingerPose, RestPlacement } from './restPose';
import type { Finger, Hand } from './types';

/**
 * The skeleton of one hand, built from plain three.js groups.
 *
 *   root (wrist)
 *   |- palm (pitched down toward the fingers)
 *   |  `- finger base joint (yaw + knuckle flexion)
 *   |     `- middle joint (flexion)
 *   |        `- fingertip joint (flexion)
 *   |           `- tip (end marker)
 *   `- forearm and sleeve
 *
 * Every joint's local -z axis runs along the finger, so a finger is posed by
 * rotation alone. Flexion curls toward the keys, which is negative rotation about x.
 */

export interface FingerRig {
  finger: Finger;
  /** [knuckle (base), middle joint, fingertip joint]. */
  joints: [THREE.Group, THREE.Group, THREE.Group];
  /** Marks the center of the fingertip, at the end of the last segment. */
  tip: THREE.Object3D;
}

export interface HandRig {
  hand: Hand;
  root: THREE.Group;
  palm: THREE.Group;
  fingers: Record<Finger, FingerRig>;
  dispose(): void;
}

export interface HandMaterials {
  skin: THREE.MeshPhysicalMaterial;
  nail: THREE.MeshPhysicalMaterial;
  sleeve: THREE.MeshStandardMaterial;
}

const NAIL_PINK = new THREE.Color('#f2c3bd');

export function createHandMaterials(skinTone: string): HandMaterials {
  const materials: HandMaterials = {
    skin: new THREE.MeshPhysicalMaterial({
      roughness: 0.62,
      metalness: 0,
      sheen: 0.5,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#ffb7a3'),
    }),
    nail: new THREE.MeshPhysicalMaterial({
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
    }),
    sleeve: new THREE.MeshStandardMaterial({
      color: '#2c3441',
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
  };
  setSkinTone(materials, skinTone);
  return materials;
}

export function setSkinTone(materials: HandMaterials, skinTone: string): void {
  const tone = new THREE.Color(skinTone);
  materials.skin.color.copy(tone);
  materials.nail.color.copy(tone).lerp(NAIL_PINK, 0.55);
}

export function disposeHandMaterials(materials: HandMaterials): void {
  materials.skin.dispose();
  materials.nail.dispose();
  materials.sleeve.dispose();
}

/* -------------------------------------------------------------------------- */

/** Palm: a rounded slab that narrows toward the wrist. */
function palmGeometry(): THREE.BufferGeometry {
  const depth = PALM.length + 0.5;
  const geometry = new RoundedBoxGeometry(PALM.width, PALM.thickness, depth, 4, 0.32);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    // t runs from 0 at the wrist end (+z) to 1 at the knuckle end (-z).
    const t = THREE.MathUtils.clamp((depth / 2 - pos.getZ(i)) / depth, 0, 1);
    pos.setX(i, pos.getX(i) * THREE.MathUtils.lerp(0.78, 1, t));
  }
  pos.needsUpdate = true;
  return geometry;
}

/** A cylinder whose axis runs along z. */
function tubeGeometry(radiusFront: number, radiusBack: number, length: number, openEnded = false) {
  // CylinderGeometry takes radiusTop first; after rotateX(-90deg) the top points to -z, the front.
  const geometry = new THREE.CylinderGeometry(radiusFront, radiusBack, length, 32, 1, openEnded);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function createHandRig(hand: Hand, materials: HandMaterials): HandRig {
  const sign = inwardSign(hand);
  const geometries: THREE.BufferGeometry[] = [];

  const addMesh = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ): THREE.Mesh => {
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const root = new THREE.Group();
  root.name = `${hand}-hand`;

  const palm = new THREE.Group();
  palm.name = `${hand}-palm`;
  palm.rotation.x = PALM.pitch;
  root.add(palm);

  // Palm slab, tapering to the wrist.
  const slab = addMesh(palm, palmGeometry(), materials.skin);
  slab.position.set(0, 0, 0.35 - (PALM.length + 0.5) / 2);

  // Thumb-side muscle (thenar mound).
  const mound = addMesh(palm, new THREE.SphereGeometry(1, 24, 16), materials.skin);
  mound.position.set(sign * 1.75, -0.2, -1.2);
  mound.scale.set(0.95, 0.55, 1.5);

  // Forearm rises away from the wrist, with a sleeve over most of it.
  const forearm = new THREE.Group();
  forearm.rotation.x = -0.2;
  root.add(forearm);

  const arm = addMesh(forearm, tubeGeometry(1.45, 1.7, 6), materials.skin);
  arm.position.z = 3;
  arm.scale.y = 0.62;

  const sleeve = addMesh(forearm, tubeGeometry(1.8, 1.95, 3.2, true), materials.sleeve);
  sleeve.position.z = 4.3;
  sleeve.scale.y = 0.7;
  sleeve.castShadow = false;

  // Fingers and thumb.
  const fingers = {} as Record<Finger, FingerRig>;

  for (const finger of FINGER_ORDER) {
    const spec = FINGER_SPECS[finger];

    const base = new THREE.Group();
    base.name = `${hand}-${finger}`;
    base.rotation.order = 'YXZ'; // yaw first, then flex about the yawed x axis
    base.position.set(sign * spec.base.inward, spec.base.y, spec.base.z);
    palm.add(base);

    const joints: THREE.Group[] = [base];
    let parent: THREE.Group = base;
    let tip: THREE.Object3D = base;

    for (let i = 0; i < 3; i++) {
      const length = spec.lengths[i] as number;
      const radiusStart = spec.radii[i] as number;
      const radiusEnd = spec.radii[i + 1] as number;

      // Joint ball at the start of the segment, then the tapered segment itself.
      addMesh(parent, new THREE.SphereGeometry(radiusStart, 20, 14), materials.skin);
      const segment = addMesh(parent, tubeGeometry(radiusEnd, radiusStart, length), materials.skin);
      segment.position.z = -length / 2;

      if (i < 2) {
        const next = new THREE.Group();
        next.position.z = -length;
        parent.add(next);
        joints.push(next);
        parent = next;
      } else {
        // Rounded fingertip and nail on the back (+y) of the last segment.
        const end = new THREE.Object3D();
        end.position.z = -length;
        parent.add(end);
        tip = end;
        addMesh(end, new THREE.SphereGeometry(radiusEnd, 20, 14), materials.skin);

        const along = 0.55;
        const radiusHere = THREE.MathUtils.lerp(radiusStart, radiusEnd, along);
        const nail = addMesh(parent, new THREE.SphereGeometry(1, 16, 12), materials.nail);
        nail.position.set(0, radiusHere * 0.9, -length * along);
        nail.scale.set(radiusHere * 0.62, 0.08, length * 0.42);
        nail.castShadow = false;
      }
    }

    fingers[finger] = {
      finger,
      joints: joints as [THREE.Group, THREE.Group, THREE.Group],
      tip,
    };
  }

  return {
    hand,
    root,
    palm,
    fingers,
    dispose: () => geometries.forEach((g) => g.dispose()),
  };
}

/** Pose one finger from solved joint angles. */
export function applyFingerPose(rig: HandRig, finger: Finger, pose: FingerPose): void {
  const [knuckle, middle, tip] = rig.fingers[finger].joints;
  knuckle.rotation.set(-pose.f1, pose.yaw, 0);
  middle.rotation.x = -pose.f2;
  tip.rotation.x = -pose.f3;
}

/** Move the wrist and pose every finger. */
export function applyPlacement(rig: HandRig, placement: RestPlacement): void {
  rig.root.position.set(...placement.root);
  for (const finger of FINGER_ORDER) applyFingerPose(rig, finger, placement.poses[finger]);
}
