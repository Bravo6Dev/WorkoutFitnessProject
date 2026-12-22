import { formatClock } from './workoutDraft';

export const allDone = 'All sets done';

export function restStatus(seconds: number) {
  return seconds > 0 ? `Resting, ${formatClock(seconds)} left` : 'Rest done';
}
