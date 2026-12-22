import { illustrations } from './illustrations';

/** What an exercise needs to be drawn. Unknown parts fall back to the next best picture. */
export interface ExerciseLook {
  name: string;
  muscleGroup?: { name: string };
  isSystem?: boolean;
}

/** Drawings show specific movements, so only the shared exercise of that exact name may use one. */
export function illustrationOf({ name, isSystem }: ExerciseLook) {
  return isSystem ? illustrations[name] : undefined;
}

export function initials(name: string) {
  return name.split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase();
}
