import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LessonIntroModal } from '../components/LessonIntroModal';
import { LessonList } from '../components/LessonList';
import { useTypingSession } from '../context/TypingSessionContext';
import { LESSONS as FALLBACK_LESSONS } from '../data/lessonsData';
import { useGetLessonsQuery } from '../redux/features/typing/typingApi';
import type { Lesson } from '../types';

export const LessonsPage: React.FC = () => {
  const navigate = useNavigate();
  const { stats } = useTypingSession();
  const [selectedLessonForIntro, setSelectedLessonForIntro] = useState<Lesson | null>(null);

  const { data, isLoading, isError } = useGetLessonsQuery(undefined);

  const lessons: Lesson[] = useMemo(() => {
    const apiLessons = data?.data;
    if (Array.isArray(apiLessons) && apiLessons.length > 0) {
      return apiLessons.map((item: Lesson & { lessonId?: string }) => ({
        ...item,
        id: item.lessonId || item.id,
      }));
    }
    // Graceful fallback if backend is offline or unseeded
    if (isError || (!isLoading && (!apiLessons || apiLessons.length === 0))) {
      return FALLBACK_LESSONS;
    }
    return [];
  }, [data, isLoading, isError]);

  const handleStartLessonFromIntro = (lesson: Lesson) => {
    setSelectedLessonForIntro(null);
    navigate(`/lessons/${lesson.id}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-600">পাঠসমূহ লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <>
      <LessonList
        lessons={lessons}
        completedLessonIds={stats.completedLessons}
        onSelectLesson={(lesson) => setSelectedLessonForIntro(lesson)}
      />

      {selectedLessonForIntro && (
        <LessonIntroModal
          lesson={selectedLessonForIntro}
          onStart={() => handleStartLessonFromIntro(selectedLessonForIntro)}
          onClose={() => setSelectedLessonForIntro(null)}
        />
      )}
    </>
  );
};

export default LessonsPage;
