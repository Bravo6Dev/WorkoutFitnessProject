import type { PersonalRecord, Stats } from '../../api/stats';
import type { Routine, RoutineSummary } from '../../api/routines';
import type { Session, SessionSummary } from '../../api/sessions';

// Fixed text that fills the screens which are shown as design only; nothing here is read from or saved to the server.

const chest = { id: 1, name: 'Chest' };
const shoulders = { id: 3, name: 'Shoulders' };
const triceps = { id: 5, name: 'Triceps' };

export const benchPress = { id: 1, name: 'Barbell Bench Press', muscleGroup: chest, isSystem: true, deleted: false };
export const inclinePress = { id: 2, name: 'Incline Dumbbell Press', muscleGroup: chest, isSystem: true, deleted: false };
export const lateralRaise = { id: 3, name: 'Dumbbell Lateral Raise', muscleGroup: shoulders, isSystem: true, deleted: false };
export const pushdown = { id: 4, name: 'Cable Triceps Pushdown', muscleGroup: triceps, isSystem: true, deleted: false };

const targets = (count: number, targetReps: number, targetWeight: number) =>
  Array.from({ length: count }, (_, index) => ({ position: index + 1, targetReps, targetWeight }));

export const routine: Routine = {
  id: 1,
  name: 'Push day',
  description: 'Chest, shoulders and triceps.',
  exercises: [
    { id: 1, position: 1, restSeconds: 120, exercise: benchPress, sets: targets(3, 8, 60) },
    { id: 2, position: 2, restSeconds: 90, exercise: inclinePress, sets: targets(3, 10, 22.5) },
    { id: 3, position: 3, restSeconds: 60, exercise: lateralRaise, sets: targets(3, 12, 8) },
    { id: 4, position: 4, restSeconds: 60, exercise: pushdown, sets: targets(3, 12, 25) },
  ],
};

export const routines: RoutineSummary[] = [
  { id: 1, name: 'Push day', description: 'Chest, shoulders and triceps.', exerciseCount: 4, setCount: 12, updatedAt: '2026-12-20' },
  { id: 2, name: 'Pull day', description: 'Back and biceps.', exerciseCount: 5, setCount: 15, updatedAt: '2026-12-18' },
  { id: 3, name: 'Leg day', description: 'Quadriceps, hamstrings and calves.', exerciseCount: 5, setCount: 16, updatedAt: '2026-12-16' },
];

export const sessions: SessionSummary[] = [
  { id: 1, name: 'Push day', sessionDate: '2026-12-20', notes: null, exerciseCount: 2, setCount: 6, repCount: 54, volume: 2135 },
  { id: 2, name: 'Pull day', sessionDate: '2026-12-17', notes: null, exerciseCount: 5, setCount: 15, repCount: 148, volume: 5240 },
  { id: 3, name: 'Leg day', sessionDate: '2026-12-14', notes: null, exerciseCount: 5, setCount: 16, repCount: 160, volume: 8420 },
  { id: 4, name: 'Push day', sessionDate: '2026-11-29', notes: null, exerciseCount: 4, setCount: 12, repCount: 122, volume: 3960 },
];

const performed = (first: number, weight: number, reps: number[]) =>
  reps.map((count, index) => ({ id: first + index, position: index + 1, weight, reps: count, volume: weight * count }));

export const session: Session = {
  id: 1,
  name: 'Push day',
  sessionDate: '2026-12-20',
  notes: 'Bench felt strong. Add weight next time.',
  createdAt: '2026-12-20',
  exercises: [
    { id: 1, position: 1, exercise: benchPress, sets: performed(1, 62.5, [8, 8, 7]), volume: 1437.5 },
    { id: 2, position: 2, exercise: inclinePress, sets: performed(4, 22.5, [11, 10, 10]), volume: 697.5 },
  ],
  volume: 2135,
  setCount: 6,
  repCount: 54,
};

export const stats: Stats = {
  range: { from: '2026-11-23', to: '2026-12-22' },
  totals: { sessions: 12, sets: 168, reps: 1620, volume: 58340 },
  weekly: [
    { weekStart: '2026-11-23', sessions: 3, volume: 13200 },
    { weekStart: '2026-11-30', sessions: 2, volume: 9800 },
    { weekStart: '2026-12-07', sessions: 4, volume: 19560 },
    { weekStart: '2026-12-14', sessions: 3, volume: 15780 },
  ],
  exercises: [{
    exercise: benchPress,
    points: [
      { sessionId: 4, sessionDate: '2026-11-29', maxWeight: 57.5, volume: 1330 },
      { sessionId: 3, sessionDate: '2026-12-06', maxWeight: 60, volume: 1380 },
      { sessionId: 2, sessionDate: '2026-12-13', maxWeight: 60, volume: 1440 },
      { sessionId: 1, sessionDate: '2026-12-20', maxWeight: 62.5, volume: 1437.5 },
    ],
  }],
};

export const records: Pick<PersonalRecord, 'exercise' | 'bestWeight' | 'bestReps' | 'bestVolume'>[] = [
  { exercise: benchPress, bestWeight: { sessionId: 1, sessionDate: '2026-12-20', value: 62.5, reps: 8 }, bestReps: { sessionId: 4, sessionDate: '2026-11-29', value: 10, weight: 50 }, bestVolume: { sessionId: 1, sessionDate: '2026-12-20', value: 500, weight: 62.5, reps: 8 } },
  { exercise: inclinePress, bestWeight: { sessionId: 1, sessionDate: '2026-12-20', value: 22.5, reps: 11 }, bestReps: { sessionId: 1, sessionDate: '2026-12-20', value: 11, weight: 22.5 }, bestVolume: { sessionId: 1, sessionDate: '2026-12-20', value: 247.5, weight: 22.5, reps: 11 } },
];
