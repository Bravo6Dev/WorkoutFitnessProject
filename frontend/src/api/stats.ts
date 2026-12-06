import { apiRequest } from './client';
import type { MuscleGroup } from './muscleGroups';

export interface DateRange {
  from: string;
  to: string;
}

interface ResultExercise {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  deleted: boolean;
}

interface ResultSession {
  sessionId: number;
  sessionDate: string;
}

export interface Stats {
  range: { from: string | null; to: string | null };
  totals: { sessions: number; sets: number; reps: number; volume: number };
  weekly: { weekStart: string; sessions: number; volume: number }[];
  exercises: { exercise: ResultExercise; points: (ResultSession & { maxWeight: number; volume: number })[] }[];
}

export interface PersonalRecord {
  exercise: ResultExercise;
  bestWeight: ResultSession & { value: number; reps: number };
  bestReps: ResultSession & { value: number; weight: number };
  bestVolume: ResultSession & { value: number; weight: number; reps: number };
}

export function getStats(from: string | undefined, to: string | undefined, signal: AbortSignal) {
  const params = new URLSearchParams();
  if (from !== undefined) params.set('from', from);
  if (to !== undefined) params.set('to', to);
  return apiRequest<Stats>(`/stats${params.size ? `?${params}` : ''}`, { signal });
}

export function getRecords(signal: AbortSignal) {
  return apiRequest<PersonalRecord[]>('/records', { signal });
}
