import { ApiError, apiRequest } from './client';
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

export type SessionSummary = Pick<Session, 'id' | 'name' | 'sessionDate' | 'notes' | 'volume' | 'setCount' | 'repCount'> & {
  exerciseCount: number;
};

// The API calls a saved workout a session; people only ever see "workout".
function nameNotFound(error: unknown): never {
  throw error instanceof ApiError && error.status === 404 ? new ApiError(404, 'Workout not found.') : error;
}

export function listSessions(signal?: AbortSignal) {
  return apiRequest<SessionSummary[]>('/sessions', { signal });
}

export function saveSession(body: SessionInput) {
  return apiRequest<Session>('/sessions', { method: 'POST', body });
}

export function getSession(id: string, signal?: AbortSignal) {
  return apiRequest<Session>(`/sessions/${encodeURIComponent(id)}`, { signal }).catch(nameNotFound);
}

export function updateSession(id: number, body: SessionInput) {
  return apiRequest<Session>(`/sessions/${id}`, { method: 'PUT', body }).catch(nameNotFound);
}

export function deleteSession(id: number) {
  return apiRequest<void>(`/sessions/${id}`, { method: 'DELETE' }).catch(nameNotFound);
}
