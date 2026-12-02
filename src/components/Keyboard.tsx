import React, { useState, useRef, useEffect } from 'react';
import { BIJOY_KEYBOARD_ROWS } from '../engine/bijoyLayout';
import { HANDS_OVERHANG_PX } from './TypingHandsGuide';
import { TypingHands3D } from './TypingHands3D';
import type { Finger } from '../types';

interface KeyboardProps {
  targetKeyLabel: string | null;
  targetKeyCode?: string | null;
  requiresShift: boolean;
  activePressedCode?: string | null;
  activeFinger?: Finger | null;
}

export const Keyboard: React.FC<KeyboardProps> = ({
  targetKeyLabel,
  targetKeyCode,
  requiresShift,
  activePressedCode,
  activeFinger,
}) => {
  const [handsMode, setHandsMode] = useState<'overlay' | 'docked' | 'hidden'>('overlay');
  const [localPressedCode, setLocalPressedCode] = useState<string | null>(null);

  const keyboardGridRef = useRef<HTMLDivElement>(null);
  const pressTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const normTarget = targetKeyLabel?.toUpperCase();

  // Find key item for target — prefer exact code match, fall back to label search
  const targetKeyItem = React.useMemo(() => {
    // 1. Exact code match (most reliable — avoids fuzzy label ambiguity)
    if (targetKeyCode) {
      for (const row of BIJOY_KEYBOARD_ROWS) {
        for (const item of row) {
          if (item.code === targetKeyCode) return item;
        }
      }
    }
    // 2. Fall back to label/glyph matching
    if (!normTarget) return null;
    for (const row of BIJOY_KEYBOARD_ROWS) {
      for (const item of row) {
        if (item.label.toUpperCase() === normTarget) return item;
        if (item.normal === targetKeyLabel || item.shift === targetKeyLabel) return item;
        if (item.code === 'Space' && (normTarget === ' ' || normTarget === 'SPACE')) return item;
      }
    }
    return null;
  }, [normTarget, targetKeyLabel, targetKeyCode]);

  // Recommend opposite Shift key for proper two-handed touch typing
  const isTargetLeftHand = activeFinger?.startsWith('left');
  const recommendedShiftCode = isTargetLeftHand ? 'ShiftRight' : 'ShiftLeft';

  // Listen for physical keyboard events globally to guarantee live, real-time tactile finger response
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Clear any pending timeout
      if (pressTimeoutRef.current) {
        clearTimeout(pressTimeoutRef.current);
      }
      setLocalPressedCode(e.code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Keep visible for at least 130ms so quick strikes feel tactile and satisfying
      pressTimeoutRef.current = setTimeout(() => {
        setLocalPressedCode(prev => (prev === e.code ? null : prev));
      }, 130);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (pressTimeoutRef.current) clearTimeout(pressTimeoutRef.current);
    };
  }, []);



  const effectivePressedCode = activePressedCode || localPressedCode;

  const renderKeyGlyph = (glyph: string) => {
    if (!glyph) return '';
    const combiningMarks = ['া', 'ি', 'ী', 'ু', 'ূ', 'ে', 'ৈ', 'ৌ', 'ৃ', '্', 'ঁ'];
    if (combiningMarks.includes(glyph)) {
      return `\u00A0${glyph}`;
    }
    return glyph;
  };

  return (
    <div className="bg-slate-200/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl shadow-xl border border-slate-300 max-w-4xl mx-auto select-none relative">
      {/* Keyboard Grid with Hand Overlay.
          In overlay mode we reserve HANDS_OVERHANG_PX under the keys so the palms/wrists
          can fade out below the keyboard instead of covering the legend. */}
      <div
        className="relative"
        style={handsMode === 'overlay' ? { paddingBottom: HANDS_OVERHANG_PX } : undefined}
      >
        <div ref={keyboardGridRef} className="flex flex-col gap-1.5 relative z-0">
          {BIJOY_KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1.5 justify-center">
              {row.map(item => {
                const isTarget =
                  normTarget === item.label.toUpperCase() ||
                  (item.code === 'Space' && (normTarget === ' ' || normTarget === 'SPACE'));
                const isShiftKey = item.code === 'ShiftLeft' || item.code === 'ShiftRight';
                const isRecommendedShift = requiresShift && item.code === recommendedShiftCode;
                const isAlternateShift = requiresShift && isShiftKey && !isRecommendedShift;
                const isPhysicallyPressed = effectivePressedCode === item.code;

                // Finger color hints on key borders
                let fingerBorder = 'border-slate-300';
                if (item.finger.includes('pinky')) fingerBorder = 'border-rose-300/80 hover:border-rose-400';
                if (item.finger.includes('ring')) fingerBorder = 'border-amber-300/80 hover:border-amber-400';
                if (item.finger.includes('middle')) fingerBorder = 'border-blue-300/80 hover:border-blue-400';
                if (item.finger.includes('index')) fingerBorder = 'border-emerald-300/80 hover:border-emerald-400';
                if (item.finger === 'thumb') fingerBorder = 'border-purple-300/80 hover:border-purple-400';

                // Styling conditions (Light version: clean white keys with slate shadows)
                let bgClass = 'bg-white text-slate-800 shadow-[0_2px_0_0_#cbd5e1] hover:bg-slate-50';
                if (isPhysicallyPressed) {
                  bgClass = 'bg-emerald-400 text-slate-950 scale-95 shadow-inner ring-2 ring-emerald-300 border-emerald-400';
                } else if (isTarget) {
                  bgClass = 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-300 font-bold animate-pulse border-emerald-500';
                } else if (isRecommendedShift) {
                  bgClass = 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40 ring-2 ring-amber-300 font-bold animate-pulse border-amber-400';
                } else if (isAlternateShift) {
                  bgClass = 'bg-amber-100 text-amber-950 ring-1 ring-amber-300 font-semibold border-amber-300';
                }

                const widthClass = item.width ? item.width : 'w-11 sm:w-13.5';

                return (
                  <div
                    key={item.code}
                    data-key-code={item.code}
                    onMouseDown={() => setLocalPressedCode(item.code)}
                    onMouseUp={() => setLocalPressedCode(null)}
                    className={`h-12 sm:h-13 ${widthClass} rounded-lg flex flex-col justify-between p-1 sm:p-1.5 border ${fingerBorder} ${bgClass} transition-all duration-100 cursor-pointer text-xs relative select-none`}
                  >
                    {/* Shift Hand Hint on Recommended Shift Key */}
                    {isRecommendedShift && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black uppercase tracking-tighter whitespace-nowrap shadow-xs">
                        {item.code === 'ShiftLeft' ? 'বাম শিফট' : 'ডান শিফট'}
                      </span>
                    )}

                    {/* Top: Shift character (Bangla shifted) & English letter */}
                    <div className="flex justify-between items-center leading-none">
                      <span className={`text-[13px] font-semibold font-bangla ${isTarget ? 'text-emerald-100' : isRecommendedShift ? 'text-slate-950' : 'text-amber-600'}`}>
                        {item.shift && item.shift !== item.normal ? renderKeyGlyph(item.shift) : ''}
                      </span>
                      <span className={`text-[11px] font-mono ${isTarget ? 'text-white/80' : isRecommendedShift ? 'text-slate-800' : 'text-slate-400'}`}>
                        {item.label}
                      </span>
                    </div>

                    {/* Bottom: Normal Bangla character */}
                    <div className="flex justify-start items-end leading-none">
                      <span className={`text-[15px] sm:text-[17px] font-bold font-bangla ${isTarget ? 'text-white' : isRecommendedShift ? 'text-slate-950' : 'text-slate-800'}`}>
                        {renderKeyGlyph(item.normal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Hands Overlay - Positioned 1:1 Directly Over Keyboard Grid */}
        {handsMode === 'overlay' && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[760px] h-[460px] pointer-events-none z-20 overflow-visible typing-hands-3d">
            <TypingHands3D
              targetKeyLabel={targetKeyLabel}
              targetKeyCode={targetKeyCode || targetKeyItem?.code || null}
              activePressedCode={effectivePressedCode}
              activeFinger={activeFinger}
              requiresShift={requiresShift}
              recommendedShiftCode={recommendedShiftCode}
              handsMode="overlay"
            />
          </div>
        )}
      </div>

      {/* Hands Docked Mode (Resting Below Keys) */}
      {handsMode === 'docked' && (
        <div className="mt-4 pt-3 border-t border-slate-300 flex justify-center">
          <div className="w-full max-w-[760px] h-[340px] rounded-xl overflow-hidden bg-slate-100/90 border border-slate-300 shadow-inner">
            <TypingHands3D
              targetKeyLabel={targetKeyLabel}
              targetKeyCode={targetKeyCode || targetKeyItem?.code || null}
              activePressedCode={effectivePressedCode}
              activeFinger={activeFinger}
              requiresShift={requiresShift}
              recommendedShiftCode={recommendedShiftCode}
              handsMode="docked"
            />
          </div>
        </div>
      )}

      {/* Keyboard Legend & Hands Mode Controller */}
      <div className="mt-3 pt-3 border-t border-slate-300 flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setHandsMode(prev => (prev === 'overlay' ? 'docked' : prev === 'docked' ? 'hidden' : 'overlay'));
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bangla font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs transition cursor-pointer"
            title="হ্যান্ড গাইড মোড পরিবর্তন করুন"
          >
            <span>
              ✋ {handsMode === 'overlay' ? 'হাত: কীবোর্ডের ওপর' : handsMode === 'docked' ? 'হাত: কীবোর্ডের নিচে' : 'হাত: লুকানো'}
            </span>
          </button>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs"></span>
            পরবর্তী কি
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-xs"></span>
            প্রস্তাবিত Shift কি
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600 shadow-xs"></span>
            কমলা অক্ষর = Shift চেপে
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-slate-500 font-medium">
          <span>আঙুল নির্দেশনা:</span>
          <span className="text-emerald-700 font-bangla font-semibold">তর্জনী</span> ·
          <span className="text-blue-700 font-bangla font-semibold">মধ্যমা</span> ·
          <span className="text-amber-700 font-bangla font-semibold">অনামিকা</span> ·
          <span className="text-rose-700 font-bangla font-semibold">কনিষ্ঠা</span> ·
          <span className="text-purple-700 font-bangla font-semibold">বৃদ্ধাঙ্গুলি</span>
        </div>
      </div>
    </div>
  );
};
