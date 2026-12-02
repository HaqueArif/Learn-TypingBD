import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Finger } from '../types';
import { SINGLE_CHAR_MAP } from '../engine/bijoyLayout';

/* -------------------------------------------------------------------------- */
/*  Types & Interfaces                                                        */
/* -------------------------------------------------------------------------- */

export interface TypingHands3DProps {
  targetKeyLabel?: string | null;
  targetKeyCode?: string | null;
  activePressedCode?: string | null;
  activeFinger?: Finger | null;
  requiresShift?: boolean;
  recommendedShiftCode?: string | null;
  handsMode?: 'overlay' | 'docked' | 'hidden' | 'both' | 'left' | 'right';
  className?: string;
  style?: React.CSSProperties;
  isOverlay?: boolean;
  opacity?: number;
}

interface BoneSnapshot {
  obj: THREE.Object3D;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
}

interface FrameTween {
  fromSnap: BoneSnapshot[];
  toSnap: BoneSnapshot[];
  elapsed: number;
  duration: number;
  ease: (t: number) => number;
}

interface KeyPoseConfig {
  pose: string;
  highlight: string;
  full?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Animation & Texture Configuration (Reversed from Typing.com)              */
/* -------------------------------------------------------------------------- */

function configureTexture(tex: THREE.Texture | null) {
  if (!tex) return;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.y = -1;
  tex.offset.y = 1;
  tex.needsUpdate = true;
}

function easeCubic(t: number): number {
  const e = Math.min(1, Math.max(0, t));
  return e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
}

function snapshotBones(root: THREE.Object3D): BoneSnapshot[] {
  const list: BoneSnapshot[] = [];
  root.traverse(obj => {
    list.push({
      obj,
      pos: obj.position.clone(),
      quat: obj.quaternion.clone(),
      scale: obj.scale.clone(),
    });
  });
  return list;
}

/* -------------------------------------------------------------------------- */
/*  KEY MAP & CODE MAP                                                        */
/* -------------------------------------------------------------------------- */

export const KEY_MAP: Record<string, KeyPoseConfig> = {
  space: { pose: 'default-left', highlight: 'thumb' },
  'left-resting-hand': { pose: 'default-left', highlight: '' },
  'right-resting-hand': { pose: 'default-right', highlight: '' },

  // Home row (Left)
  'left-home-row-1': { pose: 'home-row-1-left', highlight: 'index', full: true },
  'left-home-row-2': { pose: 'home-row-2-left', highlight: 'index', full: true },
  'left-home-row-3': { pose: 'home-row-3-left', highlight: 'middle', full: true },
  'left-home-row-4': { pose: 'home-row-4-left', highlight: 'ring', full: true },
  'left-home-row-5': { pose: 'home-row-5-left', highlight: 'pinky', full: true },
  'left-home-row-6': { pose: 'home-row-6-left', highlight: 'pinky', full: true },
  'left-home-row-7': { pose: 'home-row-5-left', highlight: 'pinky', full: true },

  // Bottom row (Left)
  'left-bottom-row-1': { pose: 'bottom-row-1-left', highlight: 'index', full: true },
  'left-bottom-row-2': { pose: 'bottom-row-2-left', highlight: 'index', full: true },
  'left-bottom-row-3': { pose: 'bottom-row-3-left', highlight: 'middle', full: true },
  'left-bottom-row-4': { pose: 'bottom-row-4-left', highlight: 'ring', full: true },
  'left-bottom-row-5': { pose: 'bottom-row-5-left', highlight: 'pinky', full: true },
  'left-bottom-row-6': { pose: 'bottom-row-6-left', highlight: 'pinky', full: true },
  'left-bottom-row-7': { pose: 'bottom-row-5-left', highlight: 'pinky', full: true },

  // Top row (Left)
  'left-top-row-1': { pose: 'top-row-1-left', highlight: 'index' },
  'left-top-row-2': { pose: 'top-row-2-left', highlight: 'index' },
  'left-top-row-3': { pose: 'top-row-3-left', highlight: 'middle' },
  'left-top-row-4': { pose: 'top-row-4-left', highlight: 'ring' },
  'left-top-row-5': { pose: 'top-row-5-left', highlight: 'pinky' },
  'left-top-row-6': { pose: 'top-row-7-left', highlight: 'pinky' },
  'left-top-row-7': { pose: 'top-row-5-left', highlight: 'pinky' },

  // Number row (Left)
  'left-num-row-1': { pose: 'num-row-2-left', highlight: 'index' },
  'left-num-row-2': { pose: 'num-row-2-left', highlight: 'index' },
  'left-num-row-3': { pose: 'num-row-3-left', highlight: 'index' },
  'left-num-row-4': { pose: 'num-row-4-left', highlight: 'middle' },
  'left-num-row-5': { pose: 'num-row-5-left', highlight: 'ring' },
  'left-num-row-6': { pose: 'num-row-6-left', highlight: 'pinky' },
  'left-num-row-7': { pose: 'num-row-7-left', highlight: 'pinky' },

  // Home row (Right)
  'right-home-row-1': { pose: 'home-row-1-right', highlight: 'index', full: true },
  'right-home-row-2': { pose: 'home-row-2-right', highlight: 'index', full: true },
  'right-home-row-3': { pose: 'home-row-3-right', highlight: 'middle', full: true },
  'right-home-row-4': { pose: 'home-row-4-right', highlight: 'ring', full: true },
  'right-home-row-5': { pose: 'default-right', highlight: 'pinky', full: true },
  'right-home-row-6': { pose: 'home-row-6-right', highlight: 'pinky', full: true },
  'right-home-row-7': { pose: 'home-row-7-right', highlight: 'pinky', full: true },

  // Bottom row (Right)
  'right-bottom-row-1': { pose: 'bottom-row-1-right', highlight: 'index', full: true },
  'right-bottom-row-2': { pose: 'bottom-row-2-right', highlight: 'index', full: true },
  'right-bottom-row-3': { pose: 'bottom-row-3-right', highlight: 'middle', full: true },
  'right-bottom-row-4': { pose: 'bottom-row-4-right', highlight: 'ring', full: true },
  'right-bottom-row-5': { pose: 'bottom-row-5-right', highlight: 'pinky', full: true },
  'right-bottom-row-6': { pose: 'bottom-row-7-right', highlight: 'pinky', full: true },
  'right-bottom-row-7': { pose: 'bottom-row-5-right', highlight: 'pinky', full: true },

  // Top row (Right)
  'right-top-row-1': { pose: 'top-row-1-right', highlight: 'index' },
  'right-top-row-2': { pose: 'top-row-2-right', highlight: 'index' },
  'right-top-row-3': { pose: 'top-row-3-right', highlight: 'middle' },
  'right-top-row-4': { pose: 'top-row-4-right', highlight: 'ring' },
  'right-top-row-5': { pose: 'top-row-5-right', highlight: 'pinky' },
  'right-top-row-6': { pose: 'top-row-6-right', highlight: 'pinky' },
  'right-top-row-7': { pose: 'top-row-7-right', highlight: 'pinky' },

  // Number row (Right)
  'right-num-row-0': { pose: 'num-row-0-right', highlight: 'index' },
  'right-num-row-1': { pose: 'num-row-2-right', highlight: 'index' },
  'right-num-row-2': { pose: 'num-row-3-right', highlight: 'middle' },
  'right-num-row-3': { pose: 'num-row-4-right', highlight: 'ring' },
  'right-num-row-4': { pose: 'num-row-5-right', highlight: 'pinky' },
  'right-num-row-5': { pose: 'num-row-6-right', highlight: 'pinky' },
  'right-num-row-6': { pose: 'num-row-7-right', highlight: 'pinky' },
};

const CODE_TO_FINGER_ID: Record<string, string> = {
  Space: 'space',

  // Number row (Left)
  Backquote: 'left-num-row-7',
  Digit1: 'left-num-row-6',
  Digit2: 'left-num-row-5',
  Digit3: 'left-num-row-4',
  Digit4: 'left-num-row-2',
  Digit5: 'left-num-row-1',

  // Number row (Right)
  Digit6: 'right-num-row-0',
  Digit7: 'right-num-row-1',
  Digit8: 'right-num-row-2',
  Digit9: 'right-num-row-3',
  Digit0: 'right-num-row-4',
  Minus: 'right-num-row-5',
  Equal: 'right-num-row-6',
  Backspace: 'right-num-row-6',

  // Top row (Left)
  Tab: 'left-top-row-5',
  KeyQ: 'left-top-row-5',
  KeyW: 'left-top-row-4',
  KeyE: 'left-top-row-3',
  KeyR: 'left-top-row-2',
  KeyT: 'left-top-row-1',

  // Top row (Right)
  KeyY: 'right-top-row-1',
  KeyU: 'right-top-row-2',
  KeyI: 'right-top-row-3',
  KeyO: 'right-top-row-4',
  KeyP: 'right-top-row-5',
  BracketLeft: 'right-top-row-6',
  BracketRight: 'right-top-row-7',
  Backslash: 'right-top-row-7',

  // Home row (Left)
  CapsLock: 'left-home-row-6',
  KeyA: 'left-home-row-5',
  KeyS: 'left-home-row-4',
  KeyD: 'left-home-row-3',
  KeyF: 'left-home-row-2',
  KeyG: 'left-home-row-1',

  // Home row (Right)
  KeyH: 'right-home-row-1',
  KeyJ: 'right-home-row-2',
  KeyK: 'right-home-row-3',
  KeyL: 'right-home-row-4',
  Semicolon: 'right-home-row-5',
  Quote: 'right-home-row-6',
  Enter: 'right-home-row-7',

  // Bottom row (Left)
  ShiftLeft: 'left-bottom-row-7',
  KeyZ: 'left-bottom-row-5',
  KeyX: 'left-bottom-row-4',
  KeyC: 'left-bottom-row-3',
  KeyV: 'left-bottom-row-2',
  KeyB: 'left-bottom-row-1',

  // Bottom row (Right)
  KeyN: 'right-bottom-row-1',
  KeyM: 'right-bottom-row-2',
  Comma: 'right-bottom-row-3',
  Period: 'right-bottom-row-4',
  Slash: 'right-bottom-row-5',
  ShiftRight: 'right-bottom-row-6',
};

const FINGER_FALLBACK: Record<string, string> = {
  'left-pinky': 'left-home-row-5',
  'left-ring': 'left-home-row-4',
  'left-middle': 'left-home-row-3',
  'left-index': 'left-home-row-2',
  thumb: 'space',
  'right-index': 'right-home-row-2',
  'right-middle': 'right-home-row-3',
  'right-ring': 'right-home-row-4',
  'right-pinky': 'right-home-row-5',
};

export function resolveFingerId(
  code?: string | null,
  labelOrChar?: string | null,
  activeFinger?: Finger | null
): string | null {
  // 1. Try DOM code
  if (code && CODE_TO_FINGER_ID[code]) {
    return CODE_TO_FINGER_ID[code];
  }

  // 2. Try label or single character
  if (labelOrChar) {
    const c = labelOrChar.toLowerCase();
    if (c === ' ' || c === 'space') return 'space';

    // Check if labelOrChar is a direct Bangla character (e.g., 'ক', 'ত', 'দ')
    if (SINGLE_CHAR_MAP[labelOrChar]) {
      const mappedCode = SINGLE_CHAR_MAP[labelOrChar].code;
      if (mappedCode && CODE_TO_FINGER_ID[mappedCode]) {
        return CODE_TO_FINGER_ID[mappedCode];
      }
    }

    // Check english alphabet directly
    const charMap: Record<string, string> = {
      q: 'left-top-row-5',
      w: 'left-top-row-4',
      e: 'left-top-row-3',
      r: 'left-top-row-2',
      t: 'left-top-row-1',
      a: 'left-home-row-5',
      s: 'left-home-row-4',
      d: 'left-home-row-3',
      f: 'left-home-row-2',
      g: 'left-home-row-1',
      z: 'left-bottom-row-5',
      x: 'left-bottom-row-4',
      c: 'left-bottom-row-3',
      v: 'left-bottom-row-2',
      b: 'left-bottom-row-1',

      y: 'right-top-row-1',
      u: 'right-top-row-2',
      i: 'right-top-row-3',
      o: 'right-top-row-4',
      p: 'right-top-row-5',
      h: 'right-home-row-1',
      j: 'right-home-row-2',
      k: 'right-home-row-3',
      l: 'right-home-row-4',
      ';': 'right-home-row-5',
      "'": 'right-home-row-6',
      n: 'right-bottom-row-1',
      m: 'right-bottom-row-2',
      ',': 'right-bottom-row-3',
      '.': 'right-bottom-row-4',
      '/': 'right-bottom-row-5',
    };
    if (charMap[c]) return charMap[c];
  }

  // 3. Fallback to activeFinger prop
  if (activeFinger && FINGER_FALLBACK[activeFinger]) {
    return FINGER_FALLBACK[activeFinger];
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*  SingleHand Class                                                          */
/* -------------------------------------------------------------------------- */

class SingleHand {
  public side: 'left' | 'right';
  public group: THREE.Group;
  public clipByName: Map<string, THREE.AnimationClip>;
  public modelRoot: THREE.Group | null = null;
  public skinnedMesh: THREE.SkinnedMesh | null = null;
  public frameTransitionDuration = 0.22;
  public currentClipName: string;

  private _frameTween: FrameTween | null = null;
  private _handMaterials: THREE.MeshStandardMaterial[] = [];
  private _highlightTextures: Record<string, THREE.Texture | null> = {};

  constructor(side: 'left' | 'right') {
    this.side = side;
    this.group = new THREE.Group();
    this.clipByName = new Map();
    this.currentClipName = 'default-' + this.side;
  }

  public setupFromGLTF(
    gltf: GLTF,
    baseMap: THREE.Texture | null,
    highlightTextures: Record<string, THREE.Texture | null>
  ) {
    this._highlightTextures = highlightTextures;

    // Clone the scene hierarchy with proper skeleton rebinding
    this.modelRoot = cloneSkeleton(gltf.scene) as THREE.Group;
    this.group.add(this.modelRoot);

    // Typing.com mirrors the left hand model to produce the right hand
    if (this.side === 'right') {
      this.modelRoot.scale.x *= -1;
    }

    // Cache animation clips
    if (gltf.animations) {
      for (const clip of gltf.animations) {
        this.clipByName.set(clip.name, clip);
      }
    }

    // Prepare highlight shader uniforms
    const emptyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    emptyTex.needsUpdate = true;

    this.modelRoot.traverse(child => {
      if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
        this.skinnedMesh = child as THREE.SkinnedMesh;
      }
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: baseMap,
          roughness: 0.6,
          metalness: 0.05,
          side: THREE.DoubleSide,
        });

        const uniforms = {
          highlightMap: { value: emptyTex },
          highlightStrength: { value: 0.0 },
          highlightOpacity: { value: 0.95 },
        };
        mat.userData.highlightUniforms = uniforms;

        mat.onBeforeCompile = shader => {
          shader.uniforms.highlightMap = uniforms.highlightMap;
          shader.uniforms.highlightStrength = uniforms.highlightStrength;
          shader.uniforms.highlightOpacity = uniforms.highlightOpacity;

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <common>',
            `
            #include <common>
            uniform sampler2D highlightMap;
            uniform float highlightStrength;
            uniform float highlightOpacity;
            `
          );

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `
            #include <map_fragment>
            #if defined( USE_MAP )
              vec4 highlightSample = texture2D( highlightMap, vMapUv );
            #else
              vec4 highlightSample = texture2D( highlightMap, vUv );
            #endif
            float highlightMix = clamp( highlightSample.a * highlightStrength * highlightOpacity, 0.0, 1.0 );
            diffuseColor.rgb = mix( diffuseColor.rgb, highlightSample.rgb * 1.35, highlightMix );
            `
          );

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `
            #include <emissivemap_fragment>
            #if defined( USE_MAP )
              vec4 hEmissiveSample = texture2D( highlightMap, vMapUv );
            #else
              vec4 hEmissiveSample = texture2D( highlightMap, vUv );
            #endif
            totalEmissiveRadiance += hEmissiveSample.rgb * (hEmissiveSample.a * highlightStrength * 1.25);
            `
          );
        };

        mesh.material = mat;
        this._handMaterials.push(mat);
      }
    });

    const initialClip = 'default-' + this.side;
    this._setAnimationFrameImmediate(this.clipByName.has(initialClip) ? initialClip : 'base');
  }

  public setFingerHighlight(finger: string | null) {
    const tex = finger && this._highlightTextures[finger] ? this._highlightTextures[finger] : null;
    const strength = tex ? 1.0 : 0.0;

    for (const mat of this._handMaterials) {
      if (mat.userData.highlightUniforms) {
        if (tex) {
          mat.userData.highlightUniforms.highlightMap.value = tex;
        }
        mat.userData.highlightUniforms.highlightStrength.value = strength;
      }
    }
  }

  private _applyMergedClipsAtTime(targetClipName: string, _time: number = 0) {
    if (!this.modelRoot) return;
    const baseClip = this.clipByName.get('base');
    if (!baseClip) return;

    const tracksMap = new Map<string, THREE.KeyframeTrack>();
    for (const track of baseClip.tracks) {
      tracksMap.set(track.name, track);
    }

    if (targetClipName && targetClipName !== 'base') {
      const targetClip = this.clipByName.get(targetClipName);
      if (targetClip) {
        for (const track of targetClip.tracks) {
          tracksMap.set(track.name, track);
        }
      }
    }

    for (const track of tracksMap.values()) {
      const dotIndex = track.name.lastIndexOf('.');
      const boneName = track.name.slice(0, dotIndex);
      const property = track.name.slice(dotIndex + 1);
      const bone = this.modelRoot.getObjectByName(boneName);
      if (!bone) continue;

      if (property === 'position') {
        bone.position.fromArray(track.values, 0);
      } else if (property === 'quaternion') {
        bone.quaternion.fromArray(track.values, 0);
      } else if (property === 'scale') {
        bone.scale.fromArray(track.values, 0);
      }
    }
    this.modelRoot.updateMatrixWorld(true);
  }

  private _setAnimationFrameImmediate(clipName: string) {
    this._applyMergedClipsAtTime(clipName, 0);
    this.currentClipName = clipName;
  }

  public setAnimationFrame(clipName: string, duration: number | null = null) {
    if (!this.modelRoot) return;
    const dur = duration !== null ? duration : this.frameTransitionDuration;

    if (dur <= 0) {
      this._frameTween = null;
      this._setAnimationFrameImmediate(clipName);
      return;
    }

    const fromSnap = snapshotBones(this.modelRoot);
    this._applyMergedClipsAtTime(clipName, 0);
    const toSnap = snapshotBones(this.modelRoot);

    for (const item of fromSnap) {
      item.obj.position.copy(item.pos);
      item.obj.quaternion.copy(item.quat);
      item.obj.scale.copy(item.scale);
    }
    this.modelRoot.updateMatrixWorld(true);

    this._frameTween = {
      fromSnap,
      toSnap,
      elapsed: 0,
      duration: dur,
      ease: easeCubic,
    };
    this.currentClipName = clipName;
  }

  public update(delta: number) {
    const tween = this._frameTween;
    if (tween && this.modelRoot) {
      tween.elapsed += delta;
      const progress = Math.min(1, tween.elapsed / tween.duration);
      const easeVal = tween.ease(progress);

      for (let i = 0; i < tween.fromSnap.length; i++) {
        const from = tween.fromSnap[i];
        const to = tween.toSnap[i];
        from.obj.position.lerpVectors(from.pos, to.pos, easeVal);
        from.obj.quaternion.slerpQuaternions(from.quat, to.quat, easeVal);
        from.obj.scale.lerpVectors(from.scale, to.scale, easeVal);
      }
      this.modelRoot.updateMatrixWorld(true);

      if (progress >= 1) {
        this._frameTween = null;
      }
    }
  }

  public dispose() {
    for (const mat of this._handMaterials) {
      mat.dispose();
    }
    this._handMaterials = [];
  }
}

/* -------------------------------------------------------------------------- */
/*  Asset Cache (Shared Across Renders)                                       */
/* -------------------------------------------------------------------------- */

let cachedGLTF: GLTF | null = null;
let cachedBaseMap: THREE.Texture | null = null;
let cachedHighlightTextures: Record<string, THREE.Texture | null> | null = null;
let assetLoadingPromise: Promise<boolean> | null = null;

async function loadAssets(basePath: string = '/hands/assets/'): Promise<boolean> {
  if (cachedGLTF && cachedBaseMap && cachedHighlightTextures) {
    return true;
  }
  if (assetLoadingPromise) {
    return assetLoadingPromise;
  }

  assetLoadingPromise = (async () => {
    const texLoader = new THREE.TextureLoader();
    const loadTex = (name: string): Promise<THREE.Texture | null> =>
      new Promise(res => {
        texLoader.load(
          basePath + name,
          t => {
            configureTexture(t);
            res(t);
          },
          undefined,
          () => res(null)
        );
      });

    const [
      baseMap,
      thumb,
      index,
      middle,
      ring,
      pinky,
      thumbFull,
      indexFull,
      middleFull,
      ringFull,
      pinkyFull,
    ] = await Promise.all([
      loadTex('base-1.jpg'),
      loadTex('highlight-thumb.png'),
      loadTex('highlight-index.png'),
      loadTex('highlight-middle.png'),
      loadTex('highlight-ring.png'),
      loadTex('highlight-pinky.png'),
      loadTex('highlight-thumb-full.png'),
      loadTex('highlight-index-full.png'),
      loadTex('highlight-middle-full.png'),
      loadTex('highlight-ring-full.png'),
      loadTex('highlight-pinky-full.png'),
    ]);

    cachedBaseMap = baseMap;
    cachedHighlightTextures = {
      thumb,
      index,
      middle,
      ring,
      pinky,
      'thumb-full': thumbFull,
      'index-full': indexFull,
      'middle-full': middleFull,
      'ring-full': ringFull,
      'pinky-full': pinkyFull,
    };

    const gltfLoader = new GLTFLoader();
    cachedGLTF = await new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(basePath + 'hand-default.gltf', resolve, undefined, reject);
    });

    return true;
  })();

  return assetLoadingPromise;
}

/* -------------------------------------------------------------------------- */
/*  Main React Component: TypingHands3D                                       */
/* -------------------------------------------------------------------------- */

export const TypingHands3D: React.FC<TypingHands3DProps> = ({
  targetKeyLabel,
  targetKeyCode,
  activePressedCode,
  activeFinger,
  requiresShift = false,
  recommendedShiftCode = null,
  handsMode = 'overlay',
  className = '',
  style,
  isOverlay: _isOverlay = true,
  opacity = 0.55,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Three.js instances stored in refs
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const leftHandRef = useRef<SingleHand | null>(null);
  const rightHandRef = useRef<SingleHand | null>(null);
  const clockRef = useRef(new THREE.Clock());
  const restTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Speed adaptation
  const baseSpeedRef = useRef(0.22);
  const lastKeystrokeTimeRef = useRef<number | null>(null);
  const lastStrikeCodeRef = useRef<string | null>(null);
  const strokeIntervalsRef = useRef<number[]>([]);

  // 1. Initialize Scene & Load 3D Hands
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDisposed = false;
    let animFrameId: number;

    const init = async () => {
      try {
        await loadAssets('/hands/assets/');
        if (isDisposed || !containerRef.current || !cachedGLTF || !cachedHighlightTextures) return;

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // Lighting setup (Studio setup matching Typing.com)
        const target = new THREE.Vector3(0, 0, -0.825);
        const hemiLight = new THREE.HemisphereLight(0xf2f2fa, 0x606058, 1.3);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
        keyLight.position.set(0, 1.8, -3.8);
        keyLight.target.position.copy(target);
        scene.add(keyLight);
        scene.add(keyLight.target);

        const fillLight = new THREE.DirectionalLight(0xeae0ff, 0.55);
        fillLight.position.set(0, 1.45, 1.1);
        fillLight.target.position.copy(target);
        scene.add(fillLight);
        scene.add(fillLight.target);

        // Orthographic camera
        const w = container.clientWidth || 740;
        const h = container.clientHeight || 460;
        const aspect = w / h;
        const u = 1.4;
        const c = u * aspect;
        const camera = new THREE.OrthographicCamera(-c, c, u, -u, 0.1, 1000);
        camera.position.set(0, 3, 0);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        // WebGL Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.pointerEvents = 'none';
        renderer.domElement.style.opacity = String(opacity);
        renderer.domElement.style.webkitMaskImage = 'linear-gradient(180deg, #000 55%, rgba(0,0,0,0.3) 80%, transparent 95%)';
        renderer.domElement.style.maskImage = 'linear-gradient(180deg, #000 55%, rgba(0,0,0,0.3) 80%, transparent 95%)';
        renderer.domElement.style.filter = 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.20))';
        container.replaceChildren(renderer.domElement);
        rendererRef.current = renderer;

        // Create Left and Right hands with verified calibrated coordinates
        const leftHand = new SingleHand('left');
        const rightHand = new SingleHand('right');
        leftHand.setupFromGLTF(cachedGLTF, cachedBaseMap, cachedHighlightTextures);
        rightHand.setupFromGLTF(cachedGLTF, cachedBaseMap, cachedHighlightTextures);

        // Calibrated scale and positioning for sub-pixel Home Row alignment
        const scale = 0.45;
        const zOffset = -0.58;
        leftHand.group.scale.set(scale, scale, scale);
        rightHand.group.scale.set(scale, scale, scale);
        leftHand.group.position.set(-0.3, 0, zOffset);
        rightHand.group.position.set(-0.1, 0, zOffset);

        scene.add(leftHand.group);
        scene.add(rightHand.group);
        leftHandRef.current = leftHand;
        rightHandRef.current = rightHand;

        setIsLoaded(true);

        // Render loop
        const animate = () => {
          if (isDisposed) return;
          const delta = clockRef.current.getDelta();
          leftHand.update(delta);
          rightHand.update(delta);
          renderer.render(scene, camera);
          animFrameId = requestAnimationFrame(animate);
        };
        animFrameId = requestAnimationFrame(animate);

        // Resize handling
        const handleResize = () => {
          if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
          const curW = containerRef.current.clientWidth;
          const curH = containerRef.current.clientHeight;
          console.log('[TypingHands3D] RESIZE container dimensions:', curW, curH);
          if (curW < 1 || curH < 1) return;
          const curAspect = curW / curH;
          const curC = 1.4 * curAspect;
          cameraRef.current.left = -curC;
          cameraRef.current.right = curC;
          cameraRef.current.top = 1.4;
          cameraRef.current.bottom = -1.4;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(curW, curH);
        };

        const ro = new ResizeObserver(handleResize);
        ro.observe(container);

        return () => {
          ro.disconnect();
        };
      } catch (err) {
        console.error('Failed to initialize 3D typing hands:', err);
      }
    };

    const cleanupInit = init();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animFrameId);
      cleanupInit.then(cleanup => cleanup && cleanup());
      if (leftHandRef.current) leftHandRef.current.dispose();
      if (rightHandRef.current) rightHandRef.current.dispose();
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current.domElement.remove();
      }
      if (restTimeoutRef.current) {
        clearTimeout(restTimeoutRef.current);
      }
    };
  }, []);

  // 2. Hand visibility mode ('both' | 'left' | 'right' | 'hidden')
  useEffect(() => {
    if (!leftHandRef.current || !rightHandRef.current) return;
    const isHidden = handsMode === 'hidden';
    if (isHidden) {
      leftHandRef.current.group.visible = false;
      rightHandRef.current.group.visible = false;
      return;
    }
    if (handsMode === 'left') {
      leftHandRef.current.group.visible = true;
      rightHandRef.current.group.visible = false;
    } else if (handsMode === 'right') {
      leftHandRef.current.group.visible = false;
      rightHandRef.current.group.visible = true;
    } else {
      leftHandRef.current.group.visible = true;
      rightHandRef.current.group.visible = true;
    }
  }, [handsMode, isLoaded]);

  // 3. Target key guiding (highlights the upcoming finger to press)
  useEffect(() => {
    if (!isLoaded || !leftHandRef.current || !rightHandRef.current) return;

    // Immediately cancel any pending strike recovery timeout so it cannot wipe out this target
    if (restTimeoutRef.current) {
      clearTimeout(restTimeoutRef.current);
      restTimeoutRef.current = null;
    }

    // Resolve which finger targets the key
    const fingerId = resolveFingerId(targetKeyCode, targetKeyLabel, activeFinger);

    if (!fingerId) {
      leftHandRef.current.setAnimationFrame('default-left', 0.15);
      leftHandRef.current.setFingerHighlight(null);
      rightHandRef.current.setAnimationFrame('default-right', 0.15);
      rightHandRef.current.setFingerHighlight(null);
      return;
    }

    const mapping = KEY_MAP[fingerId];
    if (!mapping) return;

    const isLeft = mapping.pose.endsWith('-left') || fingerId.startsWith('left-');
    const strikingHand = isLeft ? leftHandRef.current : rightHandRef.current;
    const restingHand = isLeft ? rightHandRef.current : leftHandRef.current;

    const highlightName = mapping.full ? `${mapping.highlight}-full` : mapping.highlight;

    strikingHand.setAnimationFrame(mapping.pose, baseSpeedRef.current);
    strikingHand.setFingerHighlight(highlightName);

    // If shift is required, guide opposite shift hand
    if (requiresShift && recommendedShiftCode) {
      const shiftFingerId = CODE_TO_FINGER_ID[recommendedShiftCode];
      if (shiftFingerId && restingHand) {
        const shiftMap = KEY_MAP[shiftFingerId];
        if (shiftMap) {
          restingHand.setAnimationFrame(shiftMap.pose, baseSpeedRef.current);
          restingHand.setFingerHighlight(shiftMap.highlight);
          return;
        }
      }
    }

    // Default resting hand pose
    restingHand.setAnimationFrame(isLeft ? 'default-right' : 'default-left', 0.15);
    restingHand.setFingerHighlight(null);
  }, [targetKeyLabel, targetKeyCode, activeFinger, requiresShift, recommendedShiftCode, isLoaded]);

  // 4. Key strike handler
  const triggerStrike = (code: string) => {
    if (!leftHandRef.current || !rightHandRef.current) return;

    const now = performance.now();

    // Prevent duplicate triggers for the exact same key code within 60ms
    if (lastStrikeCodeRef.current === code && lastKeystrokeTimeRef.current && now - lastKeystrokeTimeRef.current < 60) {
      return;
    }
    lastStrikeCodeRef.current = code;

    // Track typing speed
    if (lastKeystrokeTimeRef.current) {
      const dt = now - lastKeystrokeTimeRef.current;
      if (dt > 60 && dt < 1200) {
        strokeIntervalsRef.current.push(dt);
        if (strokeIntervalsRef.current.length > 8) strokeIntervalsRef.current.shift();
        const avg =
          strokeIntervalsRef.current.reduce((a, b) => a + b, 0) /
          strokeIntervalsRef.current.length;
        const norm = (avg - 90) / 610;
        baseSpeedRef.current = 0.09 + 0.36 * Math.min(1, Math.max(0, norm));
      }
    }
    lastKeystrokeTimeRef.current = now;

    const fingerId = resolveFingerId(code);
    if (!fingerId) return;

    const mapping = KEY_MAP[fingerId];
    if (!mapping) return;

    const isLeft = mapping.pose.endsWith('-left') || fingerId.startsWith('left-');
    const strikingHand = isLeft ? leftHandRef.current : rightHandRef.current;

    const highlightName = mapping.full ? `${mapping.highlight}-full` : mapping.highlight;

    // Fast strike down
    strikingHand.setAnimationFrame(mapping.pose, Math.min(0.12, baseSpeedRef.current * 0.6));
    strikingHand.setFingerHighlight(highlightName);

    // Target-aware recovery: after strike, return to active target or rest
    if (restTimeoutRef.current) clearTimeout(restTimeoutRef.current);
    restTimeoutRef.current = setTimeout(() => {
      if (!strikingHand) return;

      // Re-evaluate what key is CURRENTLY targeted right now
      const currentTargetFinger = resolveFingerId(targetKeyCode, targetKeyLabel, activeFinger);
      const currentTargetMap = currentTargetFinger ? KEY_MAP[currentTargetFinger] : null;

      if (currentTargetMap && currentTargetFinger) {
        const targetIsLeft = currentTargetMap.pose.endsWith('-left') || currentTargetFinger.startsWith('left-');
        if (targetIsLeft === isLeft) {
          // If this hand is still targeted by the current step, restore its pose and highlight!
          const hl = currentTargetMap.full ? `${currentTargetMap.highlight}-full` : currentTargetMap.highlight;
          strikingHand.setAnimationFrame(currentTargetMap.pose, 0.15);
          strikingHand.setFingerHighlight(hl);
          return;
        }
      }

      // Hand is not targeted by current step; return to neutral rest
      strikingHand.setAnimationFrame(isLeft ? 'default-left' : 'default-right', 0.18);
      strikingHand.setFingerHighlight(null);
    }, 180);
  };

  // Trigger strike when activePressedCode changes
  useEffect(() => {
    if (activePressedCode) {
      triggerStrike(activePressedCode);
    }
  }, [activePressedCode]);

  // Dynamically update canvas opacity when prop changes
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.domElement.style.opacity = String(opacity);
    }
  }, [opacity]);

  // Global keydown listener for immediate physical feedback
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger for repeating held keys
      if (e.repeat) return;
      triggerStrike(e.code);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLoaded]);

  if (handsMode === 'hidden') {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`typing-hands-3d relative w-full h-full pointer-events-none select-none ${className}`}
      style={{
        ...style,
      }}
    >
      <style>{`
        .typing-hands-3d canvas {
          opacity: ${opacity} !important;
          -webkit-mask-image: linear-gradient(180deg, #000 55%, rgba(0,0,0,0.3) 80%, transparent 95%) !important;
          mask-image: linear-gradient(180deg, #000 55%, rgba(0,0,0,0.3) 80%, transparent 95%) !important;
          filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.20)) !important;
        }
      `}</style>
    </div>
  );
};
