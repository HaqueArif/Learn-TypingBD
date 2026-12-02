// import React from 'react';
// import type { Finger } from '../types';

// export interface KeyLayoutData {
//   coords: Record<string, { x: number; y: number; width: number; height: number }>;
//   containerWidth: number;
//   containerHeight: number;
// }

// export interface TypingHandsGuideProps {
//   activeFinger?: Finger | null;
//   activePressedCode?: string | null;
//   targetKeyCode?: string | null;
//   requiresShift?: boolean;
//   recommendedShiftCode?: string | null;
//   keyLayout?: KeyLayoutData | null;
//   className?: string;
//   isOverlay?: boolean;
// }

// // Authentic SVG paths extracted directly from public/1553834396.svg
// const SVG_HAND_PATHS = {
//   // Wrist base cuff (path837)
//   wristCuff:
//     'm 15.875,782.32142 c 0,0 9.071429,106.97837 7.559524,150.43451 30.434556,48.73206 321.814286,32.94879 342.980956,3.46665 -4.13087,-43.19922 -7.74992,-71.67125 -1.11404,-96.64565 C 373.99489,697.07991 27.970238,663.25892 15.875,782.32142 Z',

//   // Complete organic hand contour and 5 fingers (path826)
//   handContour:
//     'M 53.241754,793.15924 C -47.364625,757.99727 -151.10353,676.54895 -194.03116,604.54988 -236.95879,532.55081 -333.92651,429.33463 -381.55551,357.31694 -398.2745,331.4596 -458.48026,277.10445 -458.3751,242.76789 c 0.0815,-26.60301 41.58,-53.682 114.16725,-19.25263 66.82903,25.61654 109.08826,64.57592 144.23653,124.00195 15.11401,25.88946 48.14465,80.54979 91.35705,77.38306 43.212395,-3.16673 59.746317,-60.22016 65.473169,-90.40656 5.726852,-30.1864 1.732429,-77.4905 -0.691102,-135.07069 -2.423531,-57.5802 -28.51331,-97.71912 -40.624966,-207.110281 -6.341126,-57.272355 -7.124659,-112.904329 -16.036171,-172.121569 -6.75559,-56.52338 -10.2773,-168.58661 48.964734,-166.7664 64.072515,1.96863 63.653489,103.94098 67.335496,147.8505 6.050151,72.15066 20.406956,128.970725 35.260584,189.2772889 8.590066,34.8761471 9.032132,100.1576681 27.364328,167.5590011 1.254961,4.61406 20.164573,1.60104 19.893252,-3.56622 C 95.019309,91.588157 83.866438,26.973982 76.595646,-49.251605 76.814385,-113.48514 74.63855,-170.18071 70.624005,-231.19865 c 1.877643,-57.91177 -10.409928,-150.9536 31.425745,-181.85453 19.78182,-13.77807 51.85842,-11.7742 66.71589,4.96603 27.26547,46.86443 24.28209,94.94941 23.66841,148.36473 -0.85523,74.44055 16.4591,150.91242 20.57976,212.47927 3.68777,66.188807 -0.67884,135.403707 1.20271,195.03993 0.3973,12.59235 18.63845,15.96079 21.01343,2.36352 8.10124,-46.38131 10.5658,-99.273116 17.56116,-140.6269956 11.06792,-65.4292854 13.52218,-118.2894144 18.75473,-177.5822744 4.01391,-45.48377 -3.21001,-94.33621 9.69307,-136.63824 17.26013,-56.58631 94.13023,-49.91116 103.85849,1.57217 7.37837,39.04737 4.24711,74.71354 4.20359,107.82626 -0.0301,22.89685 -6.31913,71.5737 -7.39475,121.079754 -0.85228,39.226657 -6.7671,80.5182725 -12.34061,119.317948 -7.25447,50.501645 -9.67931,115.852658 -5.22489,147.407688 1.78626,12.65383 14.59974,25.93482 17.98438,18.94275 11.87294,-24.52745 15.77238,-57.49416 28.64369,-97.66082 17.0217,-53.118478 26.74399,-97.730956 44.45845,-145.005519 13.87937,-51.515915 20.51374,-111.012981 51.76971,-129.774421 16.3057,-9.78752 39.32935,-10.48577 56.46659,8.15892 25.98535,28.2711 4.39929,117.900274 -5.6048,175.603945 -7.16085,41.303881 -19.22703,88.817465 -29.39965,133.100225 -16.46587,71.67812 -25.63348,122.32679 -31.5378,182.81236 -19.68108,172.93288 -37.97446,408.1167 -136.07997,504.10355 -5.56488,5.04284 -21.88366,17.17368 -43.91912,10.11897',

//   // Palm crease line (path841)
//   palmCrease:
//     'M 33.807571,398.6384 C 107.11811,428.18348 190.08992,539.85175 204.19391,632.69051',
// };

// // Touch-typing finger color & label reference
// const FINGER_INFO: Record<
//   string,
//   {
//     hand: 'left' | 'right';
//     finger: 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';
//     color: string;
//     row: number; // 0: Number, 1: Top, 2: Home, 3: Bottom, 4: Space
//   }
// > = {
//   // Left Hand
//   Backquote: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 0 },
//   Digit1: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 0 },
//   Tab: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 1 },
//   KeyQ: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 1 },
//   CapsLock: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 2 },
//   KeyA: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 2 },
//   ShiftLeft: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 3 },
//   KeyZ: { hand: 'left', finger: 'pinky', color: '#f43f5e', row: 3 },

//   Digit2: { hand: 'left', finger: 'ring', color: '#f59e0b', row: 0 },
//   KeyW: { hand: 'left', finger: 'ring', color: '#f59e0b', row: 1 },
//   KeyS: { hand: 'left', finger: 'ring', color: '#f59e0b', row: 2 },
//   KeyX: { hand: 'left', finger: 'ring', color: '#f59e0b', row: 3 },

//   Digit3: { hand: 'left', finger: 'middle', color: '#3b82f6', row: 0 },
//   KeyE: { hand: 'left', finger: 'middle', color: '#3b82f6', row: 1 },
//   KeyD: { hand: 'left', finger: 'middle', color: '#3b82f6', row: 2 },
//   KeyC: { hand: 'left', finger: 'middle', color: '#3b82f6', row: 3 },

//   Digit4: { hand: 'left', finger: 'index', color: '#10b981', row: 0 },
//   Digit5: { hand: 'left', finger: 'index', color: '#10b981', row: 0 },
//   KeyR: { hand: 'left', finger: 'index', color: '#10b981', row: 1 },
//   KeyT: { hand: 'left', finger: 'index', color: '#10b981', row: 1 },
//   KeyF: { hand: 'left', finger: 'index', color: '#10b981', row: 2 },
//   KeyG: { hand: 'left', finger: 'index', color: '#10b981', row: 2 },
//   KeyV: { hand: 'left', finger: 'index', color: '#10b981', row: 3 },
//   KeyB: { hand: 'left', finger: 'index', color: '#10b981', row: 3 },

//   Space: { hand: 'right', finger: 'thumb', color: '#a855f7', row: 4 },

//   // Right Hand
//   Digit6: { hand: 'right', finger: 'index', color: '#10b981', row: 0 },
//   Digit7: { hand: 'right', finger: 'index', color: '#10b981', row: 0 },
//   KeyY: { hand: 'right', finger: 'index', color: '#10b981', row: 1 },
//   KeyU: { hand: 'right', finger: 'index', color: '#10b981', row: 1 },
//   KeyH: { hand: 'right', finger: 'index', color: '#10b981', row: 2 },
//   KeyJ: { hand: 'right', finger: 'index', color: '#10b981', row: 2 },
//   KeyN: { hand: 'right', finger: 'index', color: '#10b981', row: 3 },
//   KeyM: { hand: 'right', finger: 'index', color: '#10b981', row: 3 },

//   Digit8: { hand: 'right', finger: 'middle', color: '#3b82f6', row: 0 },
//   KeyI: { hand: 'right', finger: 'middle', color: '#3b82f6', row: 1 },
//   KeyK: { hand: 'right', finger: 'middle', color: '#3b82f6', row: 2 },
//   Comma: { hand: 'right', finger: 'middle', color: '#3b82f6', row: 3 },

//   Digit9: { hand: 'right', finger: 'ring', color: '#f59e0b', row: 0 },
//   KeyO: { hand: 'right', finger: 'ring', color: '#f59e0b', row: 1 },
//   KeyL: { hand: 'right', finger: 'ring', color: '#f59e0b', row: 2 },
//   Period: { hand: 'right', finger: 'ring', color: '#f59e0b', row: 3 },

//   Digit0: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 0 },
//   Minus: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 0 },
//   Equal: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 0 },
//   Backspace: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 0 },
//   KeyP: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 1 },
//   BracketLeft: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 1 },
//   BracketRight: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 1 },
//   Backslash: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 1 },
//   Semicolon: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 2 },
//   Quote: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 2 },
//   Enter: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 2 },
//   Slash: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 3 },
//   ShiftRight: { hand: 'right', finger: 'pinky', color: '#f43f5e', row: 3 },
// };

// export const TypingHandsGuide: React.FC<TypingHandsGuideProps> = ({
//   activeFinger,
//   activePressedCode,
//   targetKeyCode,
//   requiresShift = false,
//   recommendedShiftCode = null,
//   keyLayout = null,
//   className = '',
//   isOverlay = true,
// }) => {
//   const containerH = keyLayout?.containerHeight || 284;
//   const totalViewHeight = containerH + 80;

//   // Key coordinate helper
//   const getCoord = (code: string, fallbackX = 400, fallbackY = 142) => {
//     if (keyLayout?.coords[code]) {
//       return { x: keyLayout.coords[code].x, y: keyLayout.coords[code].y };
//     }
//     return { x: fallbackX, y: fallbackY };
//   };

//   // Determine active keys
//   const pressedInfo = activePressedCode ? FINGER_INFO[activePressedCode] : null;
//   const targetInfo = targetKeyCode ? FINGER_INFO[targetKeyCode] : null;

//   // Left & Right Hand activity detection
//   const isLeftPressed = Boolean(pressedInfo?.hand === 'left');
//   const isRightPressed = Boolean(pressedInfo?.hand === 'right');

//   const isLeftTarget = Boolean(
//     targetInfo?.hand === 'left' ||
//       (requiresShift && recommendedShiftCode === 'ShiftLeft') ||
//       activeFinger?.startsWith('left')
//   );
//   const isRightTarget = Boolean(
//     targetInfo?.hand === 'right' ||
//       (requiresShift && recommendedShiftCode === 'ShiftRight') ||
//       activeFinger?.startsWith('right') ||
//       activeFinger === 'thumb'
//   );

//   // Home key references for proportional hand placement
//   const aPos = getCoord('KeyA', 105, 142);
//   const fPos = getCoord('KeyF', 285, 142);
//   const jPos = getCoord('KeyJ', 515, 142);
//   const semiPos = getCoord('Semicolon', 695, 142);

//   // Left hand center between A & F
//   const leftHandCenterX = (aPos.x + fPos.x) / 2 + 10;
//   // Right hand center between J & Semicolon
//   const rightHandCenterX = (jPos.x + semiPos.x) / 2 - 10;

//   // Hand vertical positioning (resting just at home row and reaching downwards)
//   const handBaseY = aPos.y - 30;

//   // Calculate subtle row-reach delta for natural human typing motion
//   const getReachDeltaY = (hand: 'left' | 'right') => {
//     let row = 2; // Default home row
//     if (pressedInfo?.hand === hand) {
//       row = pressedInfo.row;
//     } else if (targetInfo?.hand === hand) {
//       row = targetInfo.row;
//     }

//     if (row === 0) return -26; // Number row reach
//     if (row === 1) return -18; // Top row reach
//     if (row === 2) return 0;   // Home row rest
//     if (row === 3) return 14;  // Bottom row reach
//     if (row === 4) return 18;  // Spacebar reach
//     return 0;
//   };

//   const leftReachY = getReachDeltaY('left');
//   const rightReachY = getReachDeltaY('right');

//   // Render authentic SVG Hand Model from user's public/1553834396.svg
//   const renderSvgHandModel = (
//     hand: 'left' | 'right',
//     isPressed: boolean,
//     isTarget: boolean,
//     reachY: number
//   ) => {
//     const isLeft = hand === 'left';
//     const centerX = isLeft ? leftHandCenterX : rightHandCenterX;
//     const handWidth = 270;
//     const handHeight = 350;

//     return (
//       <div
//         className="absolute pointer-events-none transition-transform duration-100 ease-out"
//         style={{
//           left: `${centerX - handWidth / 2}px`,
//           top: `${handBaseY}px`,
//           width: `${handWidth}px`,
//           height: `${handHeight}px`,
//           transform: `translateY(${reachY + (isPressed ? 6 : 0)}px) scale(${
//             isPressed ? 0.96 : isTarget ? 1.01 : 1
//           })`,
//           transformOrigin: 'bottom center',
//         }}
//       >
//         <svg
//           viewBox="0 180 840 1080"
//           className="w-full h-full overflow-visible drop-shadow-xl"
//           xmlns="http://www.w3.org/2000/svg"
//         >
//           <defs>
//             {/* Authentic Skin Tone from public/1553834396.svg */}
//             <linearGradient id={`handGrad-${hand}`} x1="0%" y1="0%" x2="0%" y2="100%">
//               <stop offset="0%" stopColor="#ffe4c9" stopOpacity={isOverlay ? 0.86 : 0.95} />
//               <stop offset="50%" stopColor="#f7d4b5" stopOpacity={isOverlay ? 0.82 : 0.92} />
//               <stop offset="100%" stopColor="#eec3a2" stopOpacity={isOverlay ? 0.78 : 0.88} />
//             </linearGradient>

//             <filter id={`glow-${hand}`} x="-20%" y="-20%" width="140%" height="140%">
//               <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#f59e0b" floodOpacity="0.35" />
//             </filter>
//           </defs>

//           {/* Hand Group (Mirrored horizontally for Left Hand) */}
//           <g
//             transform={
//               isLeft
//                 ? 'scale(-1, 1) translate(-840, 0)'
//                 : 'translate(0, 0)'
//             }
//           >
//             <g transform="translate(460.87525, 424.66486)">
//               {/* Wrist Cuff Base (path837) */}
//               <path
//                 d={SVG_HAND_PATHS.wristCuff}
//                 fill={`url(#handGrad-${hand})`}
//                 stroke="#ffccaa"
//                 strokeWidth="5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 className="opacity-95"
//               />

//               {/* Complete Organic Hand Body & 5 Fingers (path826) */}
//               <path
//                 d={SVG_HAND_PATHS.handContour}
//                 fill={`url(#handGrad-${hand})`}
//                 stroke="#ffccaa"
//                 strokeWidth="5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 filter={isTarget ? `url(#glow-${hand})` : undefined}
//                 className="transition-all duration-100"
//               />

//               {/* Natural Palm Crease Line (path841) */}
//               <path
//                 d={SVG_HAND_PATHS.palmCrease}
//                 fill="none"
//                 stroke="#d49579"
//                 strokeWidth="4"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 opacity="0.6"
//               />
//             </g>
//           </g>
//         </svg>
//       </div>
//     );
//   };

//   // Render tactile touch indicators directly over target key / pressed key
//   const activeCode = activePressedCode || targetKeyCode;
//   const activeCoord = activeCode ? keyLayout?.coords[activeCode] : null;
//   const activeMeta = activeCode ? FINGER_INFO[activeCode] : null;

//   // Recommended Shift touch indicator
//   const shiftCoord =
//     requiresShift && recommendedShiftCode ? keyLayout?.coords[recommendedShiftCode] : null;

//   return (
//     <div
//       className={`w-full pointer-events-none select-none relative ${className}`}
//       style={{ height: `${totalViewHeight}px` }}
//     >
//       {/* 1. LEFT HAND - Exact Authentic SVG Model */}
//       {renderSvgHandModel('left', isLeftPressed, isLeftTarget, leftReachY)}

//       {/* 2. RIGHT HAND - Exact Authentic SVG Model */}
//       {renderSvgHandModel('right', isRightPressed, isRightTarget, rightReachY)}

//       {/* 3. TACTILE KEY TARGET & STRIKE FEEDBACK (Typing.com Style) */}
//       {activeCoord && activeMeta && (
//         <div
//           className="absolute pointer-events-none transition-all duration-75 ease-out -translate-x-1/2 -translate-y-1/2"
//           style={{
//             left: `${activeCoord.x}px`,
//             top: `${activeCoord.y}px`,
//           }}
//         >
//           {/* Target Key Pulsing Radar */}
//           {!activePressedCode && (
//             <div
//               className="w-12 h-12 rounded-full absolute -inset-0 m-auto animate-ping opacity-60"
//               style={{
//                 backgroundColor: activeMeta.color,
//               }}
//             />
//           )}

//           {/* Keypress Contact Impact Flash */}
//           {activePressedCode && (
//             <div
//               className="w-14 h-14 rounded-full absolute -inset-1 m-auto animate-pulse"
//               style={{
//                 backgroundColor: activeMeta.color,
//                 opacity: 0.35,
//               }}
//             />
//           )}

//           {/* Fingertip Tactile Contact Badge */}
//           <div
//             className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-lg transition-transform duration-75 ${
//               activePressedCode
//                 ? 'scale-110 ring-4 ring-white text-slate-950 font-black'
//                 : 'ring-2 ring-white/90 text-white font-black'
//             }`}
//             style={{
//               backgroundColor: activeMeta.color,
//             }}
//           >
//             {activeCode === 'Space'
//               ? '␣'
//               : activeCode?.startsWith('Key')
//               ? activeCode.slice(3)
//               : activeCode?.startsWith('Digit')
//               ? activeCode.slice(5)
//               : (activeCode || '').replace('ShiftLeft', 'Shift').replace('ShiftRight', 'Shift')}
//           </div>
//         </div>
//       )}

//       {/* 4. OPPOSITE SHIFT TACTILE INDICATOR (When Shift is Required) */}
//       {shiftCoord && (
//         <div
//           className="absolute pointer-events-none transition-all duration-75 ease-out -translate-x-1/2 -translate-y-1/2"
//           style={{
//             left: `${shiftCoord.x}px`,
//             top: `${shiftCoord.y}px`,
//           }}
//         >
//           <div className="w-12 h-12 rounded-full absolute -inset-0 m-auto animate-ping bg-amber-400 opacity-60" />
//           <div className="px-2.5 py-1 rounded-full flex items-center justify-center font-black text-[11px] bg-amber-400 text-slate-950 shadow-lg ring-2 ring-white/90 uppercase tracking-tight">
//             Shift
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Finger } from '../types';

/* -------------------------------------------------------------------------- */
/*  Public types / constants                                                  */
/* -------------------------------------------------------------------------- */

export interface KeyLayoutData {
  coords: Record<string, { x: number; y: number; width: number; height: number }>;
  containerWidth: number;
  containerHeight: number;
}

/** Extra space (px) the keyboard card must reserve under the keys in "overlay" mode,
 *  so the palms/wrists have room to fade out below the keyboard. */
export const HANDS_OVERHANG_PX = 150;

interface TypingHandsGuideProps {
  activeFinger?: Finger | null;
  activePressedCode?: string | null;
  targetKeyCode?: string | null;
  requiresShift: boolean;
  recommendedShiftCode: string;
  keyLayout: KeyLayoutData | null;
  isOverlay: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Finger model                                                              */
/* -------------------------------------------------------------------------- */

type Side = 'left' | 'right';
type Digit = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';
type FingerId = `${Side}-${Digit}`;
interface Pt {
  x: number;
  y: number;
}

const SIDES: Side[] = ['left', 'right'];
const DIGITS: Digit[] = ['pinky', 'ring', 'middle', 'index', 'thumb'];
const FINGER_IDS: FingerId[] = SIDES.flatMap(s => DIGITS.map(d => `${s}-${d}` as FingerId));

// Same palette as the original hand SVG
const SKIN_FILL = '#ffe0bd';
const SKIN_LINE = '#ffccaa';
const SKIN_PRESSED = '#ffd5ab';
const NAIL_FILL = '#fff4e8';

// Matches the finger border colours used on the keyboard keys
const FINGER_COLOR: Record<Digit, string> = {
  index: '#34d399',
  middle: '#60a5fa',
  ring: '#fbbf24',
  pinky: '#fb7185',
  thumb: '#c084fc',
};

const HAND_OPACITY = 0.84;

// Standard touch-typing assignment, by physical key code
const CODE_TO_FINGER: Record<string, FingerId> = {};
const assign = (id: FingerId, codes: string[]) => codes.forEach(c => (CODE_TO_FINGER[c] = id));
assign('left-pinky', ['Backquote', 'Digit1', 'Tab', 'KeyQ', 'CapsLock', 'KeyA', 'ShiftLeft', 'KeyZ', 'ControlLeft']);
assign('left-ring', ['Digit2', 'KeyW', 'KeyS', 'KeyX']);
assign('left-middle', ['Digit3', 'KeyE', 'KeyD', 'KeyC']);
assign('left-index', ['Digit4', 'Digit5', 'KeyR', 'KeyT', 'KeyF', 'KeyG', 'KeyV', 'KeyB']);
assign('right-index', ['Digit6', 'Digit7', 'KeyY', 'KeyU', 'KeyH', 'KeyJ', 'KeyN', 'KeyM']);
assign('right-middle', ['Digit8', 'KeyI', 'KeyK', 'Comma']);
assign('right-ring', ['Digit9', 'KeyO', 'KeyL', 'Period']);
assign('right-pinky', [
  'Digit0', 'Minus', 'Equal', 'Backspace', 'BracketLeft', 'BracketRight', 'Backslash',
  'KeyP', 'Semicolon', 'Quote', 'Enter', 'Slash', 'ShiftRight', 'ControlRight',
]);
assign('right-thumb', ['Space']);

function parseFinger(raw?: string | null): FingerId | null {
  if (!raw) return null;
  const s = raw.toLowerCase();
  const digit = DIGITS.find(d => s.includes(d));
  if (!digit) return null;
  const side: Side = s.includes('left') ? 'left' : 'right';
  return `${side}-${digit}` as FingerId;
}

export const _sideOf = (id: FingerId): Side => (id.startsWith('left') ? 'left' : 'right');
export const _digitOf = (id: FingerId): Digit => id.split('-')[1] as Digit;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* -------------------------------------------------------------------------- */
/*  Rig: where everything sits for the current keyboard size                  */
/* -------------------------------------------------------------------------- */

// Hand geometry in units of "key pitch" (p), expressed for a RIGHT hand
// (thumb on the left). The left hand is the mirror image.
// x: distance from the palm centre, y: distance below the home row.
const BASE_LOCAL: Record<Digit, [number, number]> = {
  index: [-1.3, 2.78],
  middle: [-0.43, 3.0],
  ring: [0.44, 2.82],
  pinky: [1.28, 2.2],
  thumb: [-0.95, 4.75],
};
// Real (fully stretched) finger length in key pitches. The resting distance from knuckle
// to key is shorter than this, so the fingers sit curled; the more a finger has to
// reach, the straighter it gets.
const FULL_LEN: Record<Digit, number> = { index: 3.55, middle: 3.9, ring: 3.6, pinky: 2.95, thumb: 2.5 };
// finger widths in key pitches
const WIDTH: Record<Digit, number> = { index: 0.8, middle: 0.82, ring: 0.78, pinky: 0.66, thumb: 1.0 };

const PALM_PATH_LOCAL = [
  'M -1.80 2.70',
  'C -1.58 2.46 -1.18 2.50 -0.88 2.64',
  'C -0.56 2.80 -0.14 2.72 0.22 2.60',
  'C 0.64 2.46 0.96 2.06 1.30 1.96',
  'C 1.52 1.92 1.70 2.00 1.78 2.14',
  'C 1.94 3.00 1.70 4.10 1.28 4.80',
  'L 1.04 7.60',
  'L -1.06 7.60',
  'L -1.18 5.20',
  'C -1.62 4.50 -1.92 3.60 -1.94 3.00',
  'C -1.93 2.88 -1.87 2.78 -1.80 2.70 Z',
].join(' ');

const HOME_CODE: Record<Exclude<Digit, 'thumb'>, [string, string]> = {
  // [left key, right key]
  index: ['KeyF', 'KeyJ'],
  middle: ['KeyD', 'KeyK'],
  ring: ['KeyS', 'KeyL'],
  pinky: ['KeyA', 'Semicolon'],
};

interface Rig {
  p: number;
  width: number;
  height: number;
  fadeFrom: number;
  mapY: (y: number) => number;
  home: Record<FingerId, Pt>;
  origin: Record<Side, Pt>;
  coords: KeyLayoutData['coords'];
}

function buildRig(layout: KeyLayoutData, isOverlay: boolean): Rig | null {
  const c = layout.coords;
  const F = c.KeyF;
  const J = c.KeyJ;
  if (!F || !J) return null;

  const p = Math.max(24, (J.x - F.x) / 3);
  const homeRealY = (F.y + J.y) / 2;
  const rowPitch = c.KeyQ ? Math.abs(F.y - c.KeyQ.y) : p;

  // In "docked" mode the hands live in their own strip under the keyboard and
  // vertical movement is compressed so the fingers still visibly travel by row.
  const dockHomeY = p * 0.95;
  const mapY = isOverlay ? (y: number) => y : (y: number) => dockHomeY + (y - homeRealY) * 0.5;
  const homeY = mapY(homeRealY);

  const home = {} as Record<FingerId, Pt>;
  (Object.keys(HOME_CODE) as Exclude<Digit, 'thumb'>[]).forEach((d, i) => {
    const [lc, rc] = HOME_CODE[d];
    const step = d === 'index' ? 0 : d === 'middle' ? 1 : d === 'ring' ? 2 : 3;
    home[`left-${d}`] = { x: c[lc]?.x ?? F.x - step * p, y: homeY };
    home[`right-${d}`] = { x: c[rc]?.x ?? J.x + step * p, y: homeY };
    void i;
  });

  const sp = c.Space;
  const spY = sp?.y ?? homeRealY + 2 * rowPitch;
  const spH = sp?.height ?? p * 0.9;
  const thumbY = mapY(spY + spH / 2 + 0.22 * p);

  const meanX = (side: Side) =>
    (['pinky', 'ring', 'middle', 'index'] as const).reduce((s, d) => s + home[`${side}-${d}`].x, 0) / 4;

  // Thumbs rest under the space bar, tucked toward the middle from their own hand
  // (so they stay symmetric even when the space bar isn't centred between the hands).
  const spLo = sp ? sp.x - sp.width / 2 + 0.5 * p : -Infinity;
  const spHi = sp ? sp.x + sp.width / 2 - 0.5 * p : Infinity;
  home['left-thumb'] = { x: clamp(meanX('left') + 2.25 * p, spLo, spHi), y: thumbY };
  home['right-thumb'] = { x: clamp(meanX('right') - 2.25 * p, spLo, spHi), y: thumbY };

  const width = layout.containerWidth;
  const height = isOverlay ? layout.containerHeight + HANDS_OVERHANG_PX : Math.round(homeY + 4.4 * p);
  const fadeFrom = isOverlay ? layout.containerHeight - 4 : homeY + 2.6 * p;

  return {
    p,
    width,
    height,
    fadeFrom,
    mapY,
    home,
    origin: { left: { x: meanX('left'), y: homeY }, right: { x: meanX('right'), y: homeY } },
    coords: c,
  };
}

/* -------------------------------------------------------------------------- */
/*  What each finger should be doing right now                                */
/* -------------------------------------------------------------------------- */

interface Desired {
  x: number;
  y: number;
  /** 0 = hovering/resting, 1 = pressing down on the key */
  press: number;
  /** 0 = idle, 1 = highlighted as "the finger in use" */
  glow: number;
}
type DesiredMap = Record<FingerId, Desired>;

function computeDesired(
  rig: Rig,
  input: {
    targetKeyCode?: string | null;
    activeFinger?: string | null;
    activePressedCode?: string | null;
    requiresShift: boolean;
    recommendedShiftCode: string;
  },
): DesiredMap {
  const map = {} as DesiredMap;
  FINGER_IDS.forEach(id => (map[id] = { x: rig.home[id].x, y: rig.home[id].y, press: 0, glow: 0 }));

  const engage = (id: FingerId, code: string, press: number) => {
    const key = rig.coords[code];
    if (!key) return;
    const home = rig.home[id];
    // On wide keys (Shift, Enter, Space…) land on the part of the key nearest this finger's column.
    const margin = rig.p * 0.42;
    const lo = key.x - key.width / 2 + margin;
    const hi = key.x + key.width / 2 - margin;
    const tx = lo <= hi ? clamp(home.x, lo, hi) : key.x;
    map[id] = { x: tx, y: rig.mapY(key.y), press, glow: 1 };
  };

  if (input.requiresShift && rig.coords[input.recommendedShiftCode]) {
    const shiftFinger: FingerId = input.recommendedShiftCode === 'ShiftLeft' ? 'left-pinky' : 'right-pinky';
    engage(shiftFinger, input.recommendedShiftCode, 0);
  }

  if (input.targetKeyCode) {
    const id = parseFinger(input.activeFinger) ?? CODE_TO_FINGER[input.targetKeyCode];
    if (id) engage(id, input.targetKeyCode, 0);
  }

  if (input.activePressedCode) {
    const id = CODE_TO_FINGER[input.activePressedCode];
    if (id) engage(id, input.activePressedCode, 1);
  }

  return map;
}

/* -------------------------------------------------------------------------- */
/*  Drawing helpers                                                           */
/* -------------------------------------------------------------------------- */

const f1 = (n: number) => n.toFixed(1);

/** Tapered finger with a round tip. The flat base end is hidden behind the palm. */
function fingerPath(b: Pt, t: Pt, wBase: number, wTip: number): string {
  const dx = t.x - b.x;
  const dy = t.y - b.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const rb = wBase / 2;
  const rt = wTip / 2;
  const cx = t.x - ux * rt;
  const cy = t.y - uy * rt;
  return (
    `M ${f1(b.x + nx * rb)} ${f1(b.y + ny * rb)} ` +
    `L ${f1(cx + nx * rt)} ${f1(cy + ny * rt)} ` +
    `A ${f1(rt)} ${f1(rt)} 0 0 0 ${f1(cx - nx * rt)} ${f1(cy - ny * rt)} ` +
    `L ${f1(b.x - nx * rb)} ${f1(b.y - ny * rb)} Z`
  );
}

/**
 * Curved, tapered finger with slight knuckle bulges and a round tip.
 * Returns the outline plus two crease lines (at the finger joints).
 */
function curvedFinger(
  b: Pt,
  t: Pt,
  wBase: number,
  wTip: number,
  bow: number,
): { body: string; creases: string[]; ux: number; uy: number; endC: Pt } {
  const dx = t.x - b.x;
  const dy = t.y - b.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux0 = dx / len;
  const uy0 = dy / len;
  const rt = wTip / 2;
  const e = { x: t.x - ux0 * rt, y: t.y - uy0 * rt }; // centre of the tip circle
  const mid = { x: (b.x + e.x) / 2, y: (b.y + e.y) / 2 };
  const ctrl = { x: mid.x - uy0 * bow, y: mid.y + ux0 * bow };

  const N = 14;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const centre: { p: Pt; nx: number; ny: number; w: number }[] = [];
  let lastN = { nx: 0, ny: 0 };
  let lastU = { ux: ux0, uy: uy0 };
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const q = 1 - s;
    const px = q * q * b.x + 2 * q * s * ctrl.x + s * s * e.x;
    const py = q * q * b.y + 2 * q * s * ctrl.y + s * s * e.y;
    const tx = 2 * q * (ctrl.x - b.x) + 2 * s * (e.x - ctrl.x);
    const ty = 2 * q * (ctrl.y - b.y) + 2 * s * (e.y - ctrl.y);
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    const bulge =
      1 + 0.06 * Math.exp(-(((s - 0.36) / 0.07) ** 2)) + 0.05 * Math.exp(-(((s - 0.72) / 0.07) ** 2));
    const w = (wBase + (wTip - wBase) * s) * bulge;
    left.push({ x: px + nx * (w / 2), y: py + ny * (w / 2) });
    right.push({ x: px - nx * (w / 2), y: py - ny * (w / 2) });
    centre.push({ p: { x: px, y: py }, nx, ny, w });
    lastN = { nx, ny };
    lastU = { ux: tx / tl, uy: ty / tl };
  }

  let d = `M ${f1(left[0].x)} ${f1(left[0].y)}`;
  for (let i = 1; i <= N; i++) d += ` L ${f1(left[i].x)} ${f1(left[i].y)}`;
  d += ` A ${f1(rt)} ${f1(rt)} 0 0 0 ${f1(right[N].x)} ${f1(right[N].y)}`;
  for (let i = N - 1; i >= 0; i--) d += ` L ${f1(right[i].x)} ${f1(right[i].y)}`;
  d += ' Z';

  const creases = [0.36, 0.72].map(s => {
    const c = centre[Math.round(s * N)];
    const half = c.w * 0.3;
    const a = { x: c.p.x + c.nx * half, y: c.p.y + c.ny * half };
    const z = { x: c.p.x - c.nx * half, y: c.p.y - c.ny * half };
    // bow the crease slightly toward the tip so it reads as a curled joint
    const k = { x: c.p.x + lastU.ux * 2.2, y: c.p.y + lastU.uy * 2.2 };
    return `M ${f1(a.x)} ${f1(a.y)} Q ${f1(k.x)} ${f1(k.y)} ${f1(z.x)} ${f1(z.y)}`;
  });
  void lastN;
  return { body: d, creases, ux: lastU.ux, uy: lastU.uy, endC: e };
}

function mapPalmPath(origin: Pt, m: number, p: number): string {
  return PALM_PATH_LOCAL.replace(/(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/g, (_s, lx, ly) => {
    return `${f1(origin.x + m * parseFloat(lx) * p)} ${f1(origin.y + parseFloat(ly) * p)}`;
  });
}

/* -------------------------------------------------------------------------- */
/*  Animation state                                                           */
/* -------------------------------------------------------------------------- */

type AnimMap = Record<FingerId, Desired>;
const cloneMap = (m: DesiredMap): AnimMap => {
  const out = {} as AnimMap;
  FINGER_IDS.forEach(id => (out[id] = { ...m[id] }));
  return out;
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const TypingHandsGuide: React.FC<TypingHandsGuideProps> = ({
  activeFinger,
  activePressedCode,
  targetKeyCode,
  requiresShift,
  recommendedShiftCode,
  keyLayout,
  isOverlay,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const rig = useMemo(() => (keyLayout ? buildRig(keyLayout, isOverlay) : null), [keyLayout, isOverlay]);

  const desired = useMemo(
    () =>
      rig
        ? computeDesired(rig, {
          targetKeyCode,
          activeFinger: activeFinger ? String(activeFinger) : null,
          activePressedCode,
          requiresShift,
          recommendedShiftCode,
        })
        : null,
    [rig, targetKeyCode, activeFinger, activePressedCode, requiresShift, recommendedShiftCode],
  );

  const [anim, setAnim] = useState<AnimMap | null>(null);
  const animRef = useRef<AnimMap | null>(null);
  const desiredRef = useRef<DesiredMap | null>(null);
  const rafRef = useRef<number | null>(null);
  const rigSigRef = useRef('');

  useEffect(() => {
    if (!rig || !desired) return;
    desiredRef.current = desired;

    const sig = `${Math.round(rig.width)}|${Math.round(rig.height)}|${rig.p.toFixed(1)}|${isOverlay}`;
    const reduceMotion =
      typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // First paint, resize, or reduced-motion: jump straight to the pose.
    if (!animRef.current || rigSigRef.current !== sig || reduceMotion) {
      rigSigRef.current = sig;
      animRef.current = cloneMap(desired);
      setAnim(cloneMap(desired));
      return;
    }

    if (rafRef.current !== null) return; // loop already running, it reads desiredRef

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const cur = animRef.current;
      const des = desiredRef.current;
      if (!cur || !des) {
        rafRef.current = null;
        return;
      }
      const kMove = 1 - Math.exp(-dt * 24);
      const kPress = 1 - Math.exp(-dt * 48);
      const kGlow = 1 - Math.exp(-dt * 16);
      let moving = false;

      FINGER_IDS.forEach(id => {
        const c = cur[id];
        const d = des[id];
        c.x += (d.x - c.x) * kMove;
        c.y += (d.y - c.y) * kMove;
        c.press += (d.press - c.press) * kPress;
        c.glow += (d.glow - c.glow) * kGlow;
        if (
          Math.abs(d.x - c.x) > 0.05 ||
          Math.abs(d.y - c.y) > 0.05 ||
          Math.abs(d.press - c.press) > 0.01 ||
          Math.abs(d.glow - c.glow) > 0.01
        ) {
          moving = true;
        } else {
          c.x = d.x;
          c.y = d.y;
          c.press = d.press;
          c.glow = d.glow;
        }
      });

      setAnim(cloneMap(cur));
      rafRef.current = moving ? requestAnimationFrame(tick) : null;
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [rig, desired, isOverlay]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    },
    [],
  );

  if (!rig || !anim) return null;

  const { p } = rig;
  const outlineW = Math.max(3, p * 0.07);
  const activeRing = outlineW + p * 0.11;

  /* ---- build the pose for each hand ---------------------------------- */
  const hands = SIDES.map(side => {
    const m = side === 'left' ? -1 : 1;

    // The palm drifts a little toward whichever finger is reaching.
    let dx = 0;
    let dy = 0;
    (['pinky', 'ring', 'middle', 'index'] as const).forEach(d => {
      const id = `${side}-${d}` as FingerId;
      dx += (anim[id].x - rig.home[id].x) * 0.4;
      dy += (anim[id].y - rig.home[id].y) * 0.4;
    });
    const th = anim[`${side}-thumb` as FingerId];
    const thHome = rig.home[`${side}-thumb` as FingerId];
    dx += (th.x - thHome.x) * 0.12;
    dy += (th.y - thHome.y) * 0.12;
    const mag = Math.hypot(dx, dy);
    const maxDrift = p * 1.1;
    if (mag > maxDrift) {
      dx = (dx / mag) * maxDrift;
      dy = (dy / mag) * maxDrift;
    }

    const origin = { x: rig.origin[side].x + dx, y: rig.origin[side].y + dy };

    const digits = DIGITS.map(d => {
      const id = `${side}-${d}` as FingerId;
      const a = anim[id];
      const [lx, ly] = BASE_LOCAL[d];
      const base = { x: origin.x + m * lx * p, y: origin.y + ly * p };
      const w = WIDTH[d] * p;
      const wTip = w * 0.86;
      const rt = wTip / 2;

      // pad of the finger lands on the key; tip pulls back slightly when pressing
      const len = Math.hypot(a.x - base.x, a.y - base.y) || 1;
      const ux = (a.x - base.x) / len;
      const uy = (a.y - base.y) / len;
      const pull = 3.5 * a.press;
      const tip = { x: a.x + ux * rt * 0.7 - ux * pull, y: a.y + uy * rt * 0.7 - uy * pull };

      // how far the finger is curled: short reach (resting) = curled, long reach = straight
      const full = FULL_LEN[d] * p;
      const reach = Math.hypot(tip.x - base.x, tip.y - base.y);
      const curl = clamp(1 - reach / full, 0, 0.6);
      const toCentre = (-uy) * (origin.x - base.x) + ux * (origin.y + 3 * p - base.y);
      const bow = (toCentre >= 0 ? 1 : -1) * reach * (0.035 + curl * 0.12);

      const geom = curvedFinger(base, tip, w, wTip, bow);
      const body = geom.body;
      const creaseAlpha = clamp(curl * 3.2, 0, 0.85);

      // nail
      const cx = tip.x - ux * rt;
      const cy = tip.y - uy * rt;
      const wN = wTip * (d === 'thumb' ? 0.46 : 0.62);
      const nTip = { x: cx + ux * rt * 0.62, y: cy + uy * rt * 0.62 };
      const nBase = { x: nTip.x - ux * rt * 1.75, y: nTip.y - uy * rt * 1.75 };
      const nail = fingerPath(nBase, nTip, wN, wN * 0.92);

      return { id, digit: d, body, nail, creases: geom.creases, creaseAlpha, glow: a.glow, press: a.press, color: FINGER_COLOR[d] };
    });

    // thumbs first, then fingers; the most "active" finger is drawn last (on top)
    const ordered = [...digits].sort((a, b) => {
      if (a.digit === 'thumb' && b.digit !== 'thumb') return -1;
      if (b.digit === 'thumb' && a.digit !== 'thumb') return 1;
      return a.glow - b.glow;
    });

    return { side, palm: mapPalmPath(origin, m, p), digits: ordered };
  });

  const maskId = `hands-mask-${uid}`;
  const gradId = `hands-fade-${uid}`;

  return (
    <svg
      width={rig.width}
      height={rig.height}
      viewBox={`0 0 ${rig.width} ${rig.height}`}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1={rig.fadeFrom} x2="0" y2={rig.height}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={-40} y={-160} width={rig.width + 80} height={rig.height + 200}>
          <rect x={-40} y={-160} width={rig.width + 80} height={rig.height + 200} fill={`url(#${gradId})`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <g opacity={HAND_OPACITY}>
          {hands.map(h => (
            <g key={h.side}>
              {/* 1 · outlines (drawn first so the whole hand gets one clean silhouette line) */}
              <path d={h.palm} fill={SKIN_LINE} stroke={SKIN_LINE} strokeWidth={outlineW} strokeLinejoin="round" />
              {h.digits.map(f => (
                <path
                  key={`o-${f.id}`}
                  d={f.body}
                  fill={SKIN_LINE}
                  stroke={SKIN_LINE}
                  strokeWidth={outlineW}
                  strokeLinejoin="round"
                />
              ))}

              {/* 2 · coloured glow ring + lift shadow on the finger in use */}
              {h.digits
                .filter(f => f.glow > 0.03)
                .map(f => {
                  const lift = (1 - f.press) * f.glow;
                  return (
                    <path
                      key={`g-${f.id}`}
                      d={f.body}
                      fill={f.color}
                      stroke={f.color}
                      strokeWidth={activeRing}
                      strokeLinejoin="round"
                      opacity={f.glow}
                      style={{
                        filter:
                          `drop-shadow(0 ${f1(lift * 5)}px ${f1(lift * 5 + 1)}px rgba(0,0,0,0.4)) ` +
                          `drop-shadow(0 0 ${f1(4 + f.glow * 3)}px ${f.color})`,
                      }}
                    />
                  );
                })}

              {/* 3 · skin fill – fingers first, palm on top hides the finger roots */}
              {h.digits.map(f => (
                <path
                  key={`f-${f.id}`}
                  d={f.body}
                  fill={f.press > 0.5 ? SKIN_PRESSED : SKIN_FILL}
                  stroke={SKIN_LINE}
                  strokeWidth={Math.max(1.2, p * 0.026)}
                  strokeLinejoin="round"
                />
              ))}
              <path d={h.palm} fill={SKIN_FILL} />

              {/* 4 · knuckle creases (visible when the finger is curled) + nails */}
              {h.digits.map(f =>
                f.creases.map((cd, i) => (
                  <path
                    key={`c-${f.id}-${i}`}
                    d={cd}
                    fill="none"
                    stroke={SKIN_LINE}
                    strokeWidth={Math.max(1.4, p * 0.03)}
                    strokeLinecap="round"
                    opacity={f.creaseAlpha * (f.digit === 'thumb' && i === 1 ? 0 : 1)}
                  />
                )),
              )}
              {h.digits.map(f => (
                <g key={`n-${f.id}`}>
                  <path d={f.nail} fill={NAIL_FILL} stroke={SKIN_LINE} strokeWidth={1.2} strokeLinejoin="round" />
                  {f.glow > 0.03 && <path d={f.nail} fill={f.color} opacity={0.5 * f.glow} />}
                </g>
              ))}
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
};