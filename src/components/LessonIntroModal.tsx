import React from 'react';
import type { Lesson } from '../types';
import { Target, BookOpen, Sparkles, X, ArrowRight, Award } from 'lucide-react';

interface LessonIntroModalProps {
  lesson: Lesson;
  onStart: () => void;
  onClose: () => void;
}

export const LessonIntroModal: React.FC<LessonIntroModalProps> = ({
  lesson,
  onStart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="bg-linear-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold mb-2.5">
            <Sparkles className="w-3.5 h-3.5" /> বিজয় বায়ান্ন কারিকুলাম
          </div>

          <h2 className="text-2xl font-black font-bangla tracking-tight leading-snug">
            {lesson.banglaTitle}
          </h2>
          <p className="text-xs text-emerald-100 mt-1 font-medium">
            {lesson.title}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-700 text-sm font-bangla">
          {/* Description */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed">
            {lesson.description}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-700 font-semibold">মোট অনুশীলন</div>
                <div className="text-base font-black text-emerald-700">{lesson.exercises.length} টি ধাপ</div>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 p-3.5 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-700 font-semibold">প্রস্তাবিত লক্ষ্য</div>
                <div className="text-base font-black text-indigo-700">৯৫% নির্ভুলতা</div>
              </div>
            </div>
          </div>

          {/* Keys Introduced */}
          {lesson.keysIntroduced.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                এই পাঠে নতুন কী ও বর্ণ
              </h4>
              <div className="flex flex-wrap gap-2">
                {lesson.keysIntroduced.map((key, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 rounded-xl text-sm font-bold shadow-2xs"
                  >
                    {key}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Learning Objectives */}
          {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" /> এই পাঠ শেষে আপনি পারবেন:
              </h4>
              <ul className="space-y-2">
                {lesson.learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-600 text-xs sm:text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Finger Guide Notes */}
          {lesson.fingerGuideNotes && (
            <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-amber-900 text-xs sm:text-sm leading-relaxed">
              <span className="font-bold block mb-1">💡 আঙুলের অবস্থান ও নির্দেশনা:</span>
              {lesson.fingerGuideNotes}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl text-slate-600 font-semibold hover:bg-slate-200 transition text-sm cursor-pointer"
          >
            ফিরে যান
          </button>
          <button
            onClick={onStart}
            className="px-6 py-2.5 rounded-2xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer"
          >
            অনুশীলন শুরু করুন <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

