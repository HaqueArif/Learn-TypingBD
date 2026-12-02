import type { Exercise, ExerciseStage } from '../types';

export interface StageInfo {
  stage: ExerciseStage;
  stageNumber: number;
  banglaName: string;
  badgeText: string;
  description: string;
  defaultAccuracy: number;
}

export const STAGE_CONFIG: Record<ExerciseStage, StageInfo> = {
  recognition: {
    stage: 'recognition',
    stageNumber: 1,
    banglaName: 'বর্ণ পরিচিতি',
    badgeText: 'ধাপ ১: বর্ণ পরিচিতি',
    description: 'নতুন বর্ণগুলো চিনে নিন এবং নির্ধারিত কী খুঁজে বের করুন।',
    defaultAccuracy: 90,
  },
  repetition: {
    stage: 'repetition',
    stageNumber: 2,
    banglaName: 'একক কী পুনরাবৃত্তি',
    badgeText: 'ধাপ ২: একক কী ড্রিল',
    description: 'কী চাপার পর আঙুল স্বস্থানে হোম রোতে ফিরিয়ে আনার অভ্যাস করুন।',
    defaultAccuracy: 90,
  },
  combination: {
    stage: 'combination',
    stageNumber: 3,
    banglaName: 'বর্ণ মেলবন্ধন',
    badgeText: 'ধাপ ৩: বর্ণ মেলবন্ধন',
    description: 'পরপর দুটি বর্ণ একসাথে টাইপ করে স্বাভাবিক ছন্দ তৈরি করুন।',
    defaultAccuracy: 90,
  },
  words: {
    stage: 'words',
    stageNumber: 4,
    banglaName: 'বাস্তব শব্দ',
    badgeText: 'ধাপ ৪: বাস্তব শব্দ',
    description: 'পরিচিত ও অর্থপূর্ণ বাংলা শব্দ নির্ভুলভাবে লিখুন।',
    defaultAccuracy: 90,
  },
  'mixed-words': {
    stage: 'mixed-words',
    stageNumber: 5,
    banglaName: 'মিশ্র শব্দ অনুশীলন',
    badgeText: 'ধাপ ৫: মিশ্র শব্দমালা',
    description: 'শব্দের ক্রমের ওপর নির্ভর না করে প্রতিটি শব্দ চিনে টাইপ করুন।',
    defaultAccuracy: 90,
  },
  rhythm: {
    stage: 'rhythm',
    stageNumber: 6,
    banglaName: 'ছন্দ ও সাবলীলতা',
    badgeText: 'ধাপ ৬: ছন্দ ও গতি',
    description: 'শব্দের মধ্যবর্তী বিরতি কমিয়ে সাবলীলভাবে টাইপ করুন।',
    defaultAccuracy: 93,
  },
  phrases: {
    stage: 'phrases',
    stageNumber: 7,
    banglaName: 'শব্দগুচ্ছ অনুশীলন',
    badgeText: 'ধাপ ৭: শব্দগুচ্ছ',
    description: 'ছোট শব্দগুচ্ছ টাইপ করুন এবং সঠিক সময়ে স্পেসবার চাপুন।',
    defaultAccuracy: 93,
  },
  'mixed-challenge': {
    stage: 'mixed-challenge',
    stageNumber: 8,
    banglaName: 'মিশ্র বাক্য অনুশীলন',
    badgeText: 'ধাপ ৮: বাক্য অনুশীলন',
    description: 'অনাবিল দৃষ্টি স্ক্রিনে রেখে পূর্ণ বাক্য টাইপ করুন।',
    defaultAccuracy: 93,
  },
  accuracy: {
    stage: 'accuracy',
    stageNumber: 9,
    banglaName: 'নির্ভুলতার চ্যালেঞ্জ',
    badgeText: 'ধাপ ৯: নির্ভুলতার পরীক্ষা',
    description: 'প্রতিটি বর্ণ সতর্কতার সাথে নির্ভুলভাবে টাইপ করুন।',
    defaultAccuracy: 95,
  },
  mastery: {
    stage: 'mastery',
    stageNumber: 10,
    banglaName: 'মাস্টারি টেস্ট',
    badgeText: 'ধাপ ১০: মাস্টারি টেস্ট 🏆',
    description: 'সকল বর্ণ ও শব্দ মিলিয়ে চূড়ান্ত পরীক্ষা সম্পূর্ণ করুন।',
    defaultAccuracy: 95,
  },
};

/**
 * Fallback mapping if exercise doesn't have an explicit stage set, based on 0-based index.
 */
export const STAGE_ORDER: ExerciseStage[] = [
  'recognition',
  'repetition',
  'combination',
  'words',
  'mixed-words',
  'rhythm',
  'phrases',
  'mixed-challenge',
  'accuracy',
  'mastery',
];

/**
 * Get stage info for an exercise.
 */
export function getExerciseStageInfo(exercise: Exercise, index: number): StageInfo {
  const stageKey = exercise.stage || STAGE_ORDER[Math.min(index, STAGE_ORDER.length - 1)];
  return STAGE_CONFIG[stageKey] || STAGE_CONFIG.recognition;
}

/**
 * Get target accuracy required for this exercise.
 */
export function getExerciseTargetAccuracy(exercise: Exercise, index: number): number {
  if (typeof exercise.targetAccuracy === 'number') {
    return exercise.targetAccuracy;
  }
  return getExerciseStageInfo(exercise, index).defaultAccuracy;
}

/**
 * Check if exercise accuracy meets the target threshold.
 */
export function isExercisePassed(accuracy: number, targetAccuracy: number): boolean {
  return accuracy >= targetAccuracy;
}

