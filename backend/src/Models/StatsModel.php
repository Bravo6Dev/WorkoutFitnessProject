<?php

declare(strict_types=1);

namespace App\Models;

final class StatsModel extends Model
{
    private const SAVED_SETS = 'SELECT ws.id AS session_id, ws.session_date, se.exercise_id,
                                      sets.id AS set_id, sets.weight, sets.reps, sets.weight * sets.reps AS volume
                               FROM workout_sessions ws
                               JOIN session_exercises se ON se.session_id = ws.id
                               JOIN workout_sets sets ON sets.session_exercise_id = se.id
                               WHERE ws.owner_id = ?';

    private const EXERCISE_COLUMNS = 'e.name, e.deleted_at, mg.id AS group_id, mg.name AS group_name';
    private const EXERCISE_JOINS = 'LEFT JOIN exercises e ON e.id = result.exercise_id
                                   LEFT JOIN muscle_groups mg ON mg.id = e.muscle_group_id';

    public function aggregates(int $owner, ?string $from, ?string $to): array
    {
        $savedSets = self::SAVED_SETS;
        $params = [$owner];
        if ($from !== null) {
            $savedSets .= ' AND ws.session_date >= ?';
            $params[] = $from;
        }
        if ($to !== null) {
            $savedSets .= ' AND ws.session_date <= ?';
            $params[] = $to;
        }

        return $this->query(
            'WITH saved_sets AS (' . $savedSets . '),
                  dated_sets AS (
                    SELECT *, date_trunc(\'week\', CAST(session_date AS timestamp))::date AS week_start FROM saved_sets
                  ), result AS (
                    SELECT exercise_id, session_id, session_date, week_start,
                           COUNT(DISTINCT session_id) AS sessions, COUNT(*) AS sets,
                           COALESCE(SUM(reps), 0) AS reps, COALESCE(SUM(volume), 0) AS volume,
                           MAX(weight) AS max_weight
                    FROM dated_sets
                    GROUP BY GROUPING SETS ((), (week_start), (exercise_id, session_id, session_date))
                  )
             SELECT result.*, ' . self::EXERCISE_COLUMNS . ' FROM result ' . self::EXERCISE_JOINS . '
             ORDER BY e.name, exercise_id, session_date, session_id, week_start',
            $params,
        )->fetchAll();
    }

    public function records(int $owner): array
    {
        return $this->query(
            'WITH saved_sets AS (' . self::SAVED_SETS . '), result AS (
                SELECT *,
                       ROW_NUMBER() OVER (by_exercise ORDER BY weight DESC, session_date, session_id, set_id) AS weight_rank,
                       ROW_NUMBER() OVER (by_exercise ORDER BY reps DESC, session_date, session_id, set_id) AS reps_rank,
                       ROW_NUMBER() OVER (by_exercise ORDER BY volume DESC, session_date, session_id, set_id) AS volume_rank
                FROM saved_sets
                WINDOW by_exercise AS (PARTITION BY exercise_id)
             )
             SELECT result.*, ' . self::EXERCISE_COLUMNS . ' FROM result ' . self::EXERCISE_JOINS . '
             WHERE weight_rank = 1 OR reps_rank = 1 OR volume_rank = 1
             ORDER BY e.name, exercise_id',
            [$owner],
        )->fetchAll();
    }
}
