import { apiRequest } from './client';
import type { MuscleGroup } from './muscleGroups';

interface SetInput {
  weight: number;
  reps: number;
}

export interface SessionInput {
  name: string;
  sessionDate: string;
  notes: string;
  exercises: { exerciseId: number; sets: SetInput[] }[];
}

export interface Session {
  id: number;
  name: string;
  sessionDate: string;
  notes: string | null;
  createdAt: string;
  exercises: {
    id: number;
    position: number;
    exercise: { id: number; name: string; muscleGroup: MuscleGroup; isSystem: boolean; deleted: boolean };
    sets: (SetInput & { id: number; position: number; volume: number })[];
    volume: number;
  }[];
  volume: number;
  setCount: number;
  repCount: number;
}

export function saveSession(body: SessionInput) {
  return apiRequest<Session>('/sessions', { method: 'POST', body });
}

export function getSession(id: string, signal?: AbortSignal) {
  return apiRequest<Session>(`/sessions/${encodeURIComponent(id)}`, { signal });
}
