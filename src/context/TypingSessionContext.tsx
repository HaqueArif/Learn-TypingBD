import React, { createContext, useContext, useEffect, useState } from 'react';
import { selectCurrentToken } from '../redux/features/auth/authSlice';
import { useAppSelector } from '../redux/features/hooks';
import {
  useGetMyStatsQuery,
  useResetMyStatsMutation,
  useSubmitTestResultMutation,
  useSyncMyStatsMutation,
} from '../redux/features/typing/typingApi';
import type { TestResult, UserStats } from '../types';

const STATS_STORAGE_KEY = 'bijoy_typing_stats_v1';

const INITIAL_STATS: UserStats = {
  completedLessons: [],
  totalPracticeTimeSeconds: 0,
  testsTaken: 0,
  bestWpm: 0,
  averageAccuracy: 100,
  history: [],
  struggledCharacters: {},
};

interface SaveResultOptions {
  lessonId?: string;
  exerciseId?: string;
  isLessonComplete?: boolean;
}

interface TypingSessionContextType {
  stats: UserStats;
  inputMode: 'engine' | 'native';
  setInputMode: (mode: 'engine' | 'native') => void;
  saveResult: (result: TestResult, options?: SaveResultOptions) => void;
  clearStats: () => void;
}

const TypingSessionContext = createContext<TypingSessionContextType | null>(null);

export const TypingSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const token = useAppSelector(selectCurrentToken);
  const [submitTestResult] = useSubmitTestResultMutation();
  const [syncMyStats] = useSyncMyStatsMutation();
  const [resetMyStats] = useResetMyStatsMutation();
  const { data: cloudStatsRes } = useGetMyStatsQuery(undefined, {
    skip: !token,
  });

  const [inputMode, setInputMode] = useState<'engine' | 'native'>('engine');
  const [stats, setStats] = useState<UserStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_STATS,
          ...parsed,
          struggledCharacters: parsed.struggledCharacters || {},
        };
      }
    } catch {
      // Ignore
    }
    return INITIAL_STATS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore
    }
  }, [stats]);

  useEffect(() => {
    const cloudStats = cloudStatsRes?.data;
    if (token && cloudStats) {
      setStats((prev) => ({
        ...prev,
        completedLessons: Array.from(
          new Set([...prev.completedLessons, ...(cloudStats.completedLessons || [])]),
        ),
        totalPracticeTimeSeconds: Math.max(
          prev.totalPracticeTimeSeconds,
          cloudStats.totalPracticeTimeSeconds || 0,
        ),
        testsTaken: Math.max(prev.testsTaken, cloudStats.testsTaken || 0),
        bestWpm: Math.max(prev.bestWpm, cloudStats.bestWpm || 0),
        averageAccuracy:
          cloudStats.testsTaken > prev.testsTaken
            ? cloudStats.averageAccuracy
            : prev.averageAccuracy,
        struggledCharacters: {
          ...(cloudStats.struggledCharacters || {}),
          ...prev.struggledCharacters,
        },
      }));
    }
  }, [token, cloudStatsRes]);

  useEffect(() => {
    if (token && stats.testsTaken > 0) {
      syncMyStats({
        completedLessons: stats.completedLessons,
        totalPracticeTimeSeconds: stats.totalPracticeTimeSeconds,
        testsTaken: stats.testsTaken,
        bestWpm: stats.bestWpm,
        averageAccuracy: stats.averageAccuracy,
        struggledCharacters: stats.struggledCharacters,
      }).catch(() => {
        // Offline / backend unavailable fallback
      });
    }
  }, [token]);

  const saveResult = (result: TestResult, options?: SaveResultOptions) => {
    const { lessonId, exerciseId, isLessonComplete } = options || {};

    submitTestResult({
      wpm: result.wpm,
      cpm: result.cpm,
      accuracy: result.accuracy,
      durationSeconds: result.durationSeconds,
      totalKeystrokes: result.totalKeystrokes,
      errorsCount: result.errorsCount,
      lessonOrTestTitle: result.lessonOrTestTitle,
      struggledChars: result.struggledChars,
      lessonId,
      exerciseId,
      isLessonComplete,
      inputMode,
    }).catch(() => {
      // Offline / guest fallback handled by localStorage below
    });

    setStats((prev) => {
      const newHistory = [result, ...prev.history];
      const newBestWpm = Math.max(prev.bestWpm, result.wpm);
      const totalTime = prev.totalPracticeTimeSeconds + result.durationSeconds;
      const totalAcc = newHistory.reduce((acc, curr) => acc + curr.accuracy, 0);
      const newAvgAcc = Math.round(totalAcc / newHistory.length);

      const updatedStruggled = { ...(prev.struggledCharacters || {}) };
      if (result.struggledChars) {
        Object.entries(result.struggledChars).forEach(([char, count]) => {
          const existing = updatedStruggled[char] || {
            char,
            errorCount: 0,
            totalAttempts: 0,
            lastStruggledDate: new Date().toLocaleDateString('bn-BD'),
          };
          updatedStruggled[char] = {
            ...existing,
            errorCount: existing.errorCount + count,
            totalAttempts: existing.totalAttempts + count,
            lastStruggledDate: new Date().toLocaleDateString('bn-BD'),
          };
        });
      }

      let newCompletedLessons = prev.completedLessons;
      if (isLessonComplete && lessonId) {
        if (!newCompletedLessons.includes(lessonId)) {
          newCompletedLessons = [...newCompletedLessons, lessonId];
        }
      }

      return {
        ...prev,
        bestWpm: newBestWpm,
        totalPracticeTimeSeconds: totalTime,
        testsTaken: prev.testsTaken + 1,
        averageAccuracy: newAvgAcc,
        completedLessons: newCompletedLessons,
        history: newHistory,
        struggledCharacters: updatedStruggled,
      };
    });
  };

  const clearStats = () => {
    if (
      window.confirm(
        'আপনি কি সত্যিই আপনার সমস্ত টাইপিং স্কোর, দুর্বল বর্ণ ট্র্যাকার ও ইতিহাস মুছে ফেলতে চান?',
      )
    ) {
      setStats(INITIAL_STATS);
      if (token) {
        resetMyStats().catch(() => {});
      }
    }
  };

  return (
    <TypingSessionContext.Provider
      value={{ stats, inputMode, setInputMode, saveResult, clearStats }}
    >
      {children}
    </TypingSessionContext.Provider>
  );
};

export const useTypingSession = () => {
  const ctx = useContext(TypingSessionContext);
  if (!ctx) {
    throw new Error('useTypingSession must be used within TypingSessionProvider');
  }
  return ctx;
};
