import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TypingArea } from '../components/TypingArea';
import { useTypingSession } from '../context/TypingSessionContext';
import { LESSONS as FALLBACK_LESSONS } from '../data/lessonsData';
import { useGetSingleLessonQuery } from '../redux/features/typing/typingApi';
import type { Lesson } from '../types';

export const LessonPracticePage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const { inputMode, setInputMode, saveResult } = useTypingSession();
  const [exerciseIndex, setExerciseIndex] = useState(0);

  const { data, isLoading } = useGetSingleLessonQuery(lessonId || '', {
    skip: !lessonId,
  });

  const activeLesson: Lesson | null = useMemo(() => {
    const apiLesson = data?.data as (Lesson & { lessonId?: string }) | undefined;
    if (apiLesson) {
      return {
        ...apiLesson,
        id: apiLesson.lessonId || apiLesson.id,
      };
    }
    return FALLBACK_LESSONS.find((l) => l.id === lessonId) || null;
  }, [data, lessonId]);

  useEffect(() => {
    setExerciseIndex(0);
  }, [lessonId]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-600">পাঠ লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!activeLesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-600 font-semibold mb-4">পাঠটি খুঁজে পাওয়া যায়নি।</p>
        <button
          onClick={() => navigate('/lessons')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> পাঠ তালিকায় ফিরে যান
        </button>
      </div>
    );
  }

  const currentExercise = activeLesson.exercises[exerciseIndex];

  const handleNextExercise = () => {
    if (exerciseIndex + 1 < activeLesson.exercises.length) {
      setExerciseIndex((prev) => prev + 1);
    } else {
      navigate('/lessons');
    }
  };

  const handlePrevExercise = () => {
    if (exerciseIndex > 0) {
      setExerciseIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="py-3">
      <div className="max-w-5xl mx-auto px-4 mb-2 flex items-center justify-between">
        <button
          onClick={() => navigate('/lessons')}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> পাঠ তালিকায় ফিরে যান
        </button>

        <div className="text-sm font-bold text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-bangla">
          {activeLesson.banglaTitle}
        </div>
      </div>

      <TypingArea
        key={`${activeLesson.id}-${exerciseIndex}`}
        title={activeLesson.banglaTitle}
        targetText={currentExercise.text}
        instruction={currentExercise.instruction}
        stage={currentExercise.stage}
        targetAccuracy={currentExercise.targetAccuracy}
        stepNumber={exerciseIndex + 1}
        totalSteps={activeLesson.exercises.length}
        onPrevStep={handlePrevExercise}
        onNextStep={handleNextExercise}
        onNext={handleNextExercise}
        onSelectStep={(idx) => setExerciseIndex(idx)}
        onComplete={(result) => {
          saveResult(result, {
            lessonId: activeLesson.id,
            exerciseId: currentExercise.id,
            isLessonComplete: exerciseIndex + 1 >= activeLesson.exercises.length,
          });
        }}
        inputMode={inputMode}
        onChangeInputMode={setInputMode}
      />
    </div>
  );
};

export default LessonPracticePage;
