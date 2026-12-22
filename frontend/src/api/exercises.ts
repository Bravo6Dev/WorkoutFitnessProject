import { apiRequest } from './client';
import type { MuscleGroup } from './muscleGroups';

export interface Exercise {
  id: number;
  name: string;
  description: string | null;
  muscleGroup: MuscleGroup;
  isSystem: boolean;
  isOwn: boolean;
}

export interface ExerciseInput {
  name: string;
  muscleGroupId: number;
  description?: string;
}

export function listExercises(search: string, muscleGroupId?: number, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (muscleGroupId !== undefined) params.set('muscleGroupId', String(muscleGroupId));
  return apiRequest<Exercise[]>(params.size ? `/exercises?${params}` : '/exercises', { signal });
}

export function getExercise(id: number, signal?: AbortSignal) {
  return apiRequest<Exercise>(`/exercises/${id}`, { signal });
}

export function saveExercise(body: ExerciseInput, id?: number) {
  return id === undefined
    ? apiRequest<Exercise>('/exercises', { method: 'POST', body })
    : apiRequest<Exercise>(`/exercises/${id}`, { method: 'PUT', body });
}

export function deleteExercise(id: number) {
  return apiRequest<{ mode: 'hard' | 'soft' }>(`/exercises/${id}`, { method: 'DELETE' });
}
