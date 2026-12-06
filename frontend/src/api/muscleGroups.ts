import { apiRequest } from './client';

export interface MuscleGroup {
  id: number;
  name: string;
}

export function listMuscleGroups(signal?: AbortSignal) {
  return apiRequest<MuscleGroup[]>('/muscle-groups', { signal });
}
