import { apiRequest } from './client';
import type { MuscleGroup } from './muscleGroups';

export interface RoutineSummary {
  id: number;
  name: string;
  description: string | null;
  exerciseCount: number;
  setCount: number;
  updatedAt: string;
}

export interface RoutineExerciseInfo {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  isSystem: boolean;
  deleted: boolean;
}

interface TargetSet {
  targetWeight: number;
  targetReps: number;
}

export interface Routine {
  id: number;
  name: string;
  description: string | null;
  exercises: {
    id: number;
    position: number;
    restSeconds: number;
    exercise: RoutineExerciseInfo;
    sets: (TargetSet & { position: number })[];
  }[];
}

export interface RoutineInput {
  name: string;
  description?: string;
  exercises: { exerciseId: number; restSeconds?: number; sets: TargetSet[] }[];
}

export function listRoutines(signal?: AbortSignal) {
  return apiRequest<RoutineSummary[]>('/routines', { signal });
}

export function getRoutine(id: string, signal?: AbortSignal) {
  return apiRequest<Routine>(`/routines/${encodeURIComponent(id)}`, { signal });
}

export function saveRoutine(body: RoutineInput, id?: number) {
  return id === undefined
    ? apiRequest<Routine>('/routines', { method: 'POST', body })
    : apiRequest<Routine>(`/routines/${id}`, { method: 'PUT', body });
}

export function deleteRoutine(id: number) {
  return apiRequest<void>(`/routines/${id}`, { method: 'DELETE' });
}
