import type { Session } from '../api/sessions';
import type { PersonalRecord } from '../api/stats';

/** Which sets of a saved workout hold an all-time best, and for what. Only one set holds each best. */
export function recordSetLabels(sets: Session['exercises'][number]['sets'], sessionId: number, record?: PersonalRecord) {
  const labels = new Map<number, string[]>();
  if (!record) return labels;
  const { bestWeight, bestReps, bestVolume } = record;
  const byId = [...sets].sort((left, right) => left.id - right.id);
  const matches = [
    ['weight', bestWeight, byId.find((set) => set.weight === bestWeight.value && set.reps === bestWeight.reps)],
    ['reps', bestReps, byId.find((set) => set.reps === bestReps.value && set.weight === bestReps.weight)],
    ['set volume', bestVolume, byId.find((set) => set.volume === bestVolume.value && set.weight === bestVolume.weight && set.reps === bestVolume.reps)],
  ] as const;
  for (const [label, metric, set] of matches) {
    if (metric.sessionId === sessionId && metric.value > 0 && set) {
      labels.set(set.id, [...(labels.get(set.id) ?? []), label]);
    }
  }
  return labels;
}
