import { baseApi } from '../../api/baseApi';
import type { Lesson, TestResult, UserStats } from '../../../types';

const typingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLessons: builder.query({
      query: (params?: { difficulty?: string; category?: string }) => ({
        url: '/lessons',
        method: 'GET',
        params,
      }),
      providesTags: ['Lesson'],
    }),
    getSingleLesson: builder.query({
      query: (id: string) => ({
        url: `/lessons/${id}`,
        method: 'GET',
      }),
      providesTags: ['Lesson'],
    }),
    seedLessons: builder.mutation({
      query: (lessons: Lesson[]) => ({
        url: '/lessons/seed',
        method: 'POST',
        body: { lessons },
      }),
      invalidatesTags: ['Lesson'],
    }),
    submitTestResult: builder.mutation({
      query: (
        payload: Omit<TestResult, 'id' | 'date'> & {
          lessonId?: string;
          exerciseId?: string;
          isLessonComplete?: boolean;
          inputMode?: 'engine' | 'native';
        },
      ) => ({
        url: '/test-results',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['TestResult', 'UserStats', 'Leaderboard'],
    }),
    getMyHistory: builder.query({
      query: (params?: { page?: number; limit?: number }) => ({
        url: '/test-results/my-history',
        method: 'GET',
        params,
      }),
      providesTags: ['TestResult'],
    }),
    getMyStats: builder.query({
      query: () => ({
        url: '/user-stats/me',
        method: 'GET',
      }),
      providesTags: ['UserStats'],
    }),
    syncMyStats: builder.mutation({
      query: (payload: Partial<UserStats>) => ({
        url: '/user-stats/sync',
        method: 'POST',
        body: payload,
      }),
      invalidatesTags: ['UserStats', 'Leaderboard'],
    }),
    resetMyStats: builder.mutation<unknown, void>({
      query: () => ({
        url: '/user-stats/reset',
        method: 'DELETE',
      }),
      invalidatesTags: ['UserStats'],
    }),
    getTopWpmLeaderboard: builder.query({
      query: (limit = 20) => ({
        url: '/leaderboard/top-wpm',
        method: 'GET',
        params: { limit },
      }),
      providesTags: ['Leaderboard'],
    }),
    getTroubleDrill: builder.query({
      query: () => ({
        url: '/custom-practice/trouble-drill',
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useGetLessonsQuery,
  useGetSingleLessonQuery,
  useSeedLessonsMutation,
  useSubmitTestResultMutation,
  useGetMyHistoryQuery,
  useGetMyStatsQuery,
  useSyncMyStatsMutation,
  useResetMyStatsMutation,
  useGetTopWpmLeaderboardQuery,
  useLazyGetTroubleDrillQuery,
} = typingApi;
