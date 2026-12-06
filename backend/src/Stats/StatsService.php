<?php

declare(strict_types=1);

namespace App\Stats;

use App\Http\Validator;
use DateTimeImmutable;
use PDO;
use PDOStatement;

final class StatsService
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

    public function __construct(private readonly PDO $db)
    {
    }

    public function stats(int $owner, mixed $fromInput, mixed $toInput): array
    {
        $validator = new Validator();
        $from = $fromInput === null ? null : $validator->date($fromInput, 'from');
        $to = $toInput === null ? null : $validator->date($toInput, 'to');
        if ($from !== null && $to !== null && $from > $to) {
            $validator->reject('to', 'End date must be on or after the start date.');
        }
        $validator->throwIfInvalid();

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

        $rows = $this->query(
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
        );

        $exercises = [];
        $weeks = [];
        $totals = ['sessions' => 0, 'sets' => 0, 'reps' => 0, 'volume' => 0];
        foreach ($rows as $row) {
            if ($row['exercise_id'] !== null) {
                $exerciseId = (int) $row['exercise_id'];
                $exercises[$exerciseId] ??= ['exercise' => self::exercise($row), 'points' => []];
                $exercises[$exerciseId]['points'][] = self::session($row) + [
                    'maxWeight' => (float) $row['max_weight'],
                    'volume' => (float) $row['volume'],
                ];
            } elseif ($row['week_start'] !== null) {
                $weeks[$row['week_start']] = [
                    'weekStart' => $row['week_start'],
                    'sessions' => (int) $row['sessions'],
                    'volume' => (float) $row['volume'],
                ];
            } else {
                $totals = [
                    'sessions' => (int) $row['sessions'],
                    'sets' => (int) $row['sets'],
                    'reps' => (int) $row['reps'],
                    'volume' => (float) $row['volume'],
                ];
            }
        }

        return [
            'range' => ['from' => $from, 'to' => $to],
            'totals' => $totals,
            'weekly' => self::fillWeeks($weeks, $from ?? array_key_first($weeks), $to ?? date('Y-m-d')),
            'exercises' => array_values($exercises),
        ];
    }

    private static function fillWeeks(array $weeks, ?string $from, string $to): array
    {
        if ($from === null || $from > $to) {
            return [];
        }

        $first = (new DateTimeImmutable($from))->modify('monday this week');
        $last = (new DateTimeImmutable($to))->modify('monday this week');
        $weekly = [];
        for ($week = $first; $week <= $last; $week = $week->modify('+1 week')) {
            $date = $week->format('Y-m-d');
            $weekly[] = $weeks[$date] ?? ['weekStart' => $date, 'sessions' => 0, 'volume' => 0];
        }
        return $weekly;
    }

    public function records(int $owner): array
    {
        $rows = $this->query(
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
        );

        $records = [];
        foreach ($rows as $row) {
            $exerciseId = (int) $row['exercise_id'];
            $records[$exerciseId] ??= ['exercise' => self::exercise($row)];
            $session = self::session($row);
            $weight = (float) $row['weight'];
            $reps = (int) $row['reps'];
            if ((int) $row['weight_rank'] === 1) {
                $records[$exerciseId]['bestWeight'] = ['value' => $weight, 'reps' => $reps] + $session;
            }
            if ((int) $row['reps_rank'] === 1) {
                $records[$exerciseId]['bestReps'] = ['value' => $reps, 'weight' => $weight] + $session;
            }
            if ((int) $row['volume_rank'] === 1) {
                $records[$exerciseId]['bestVolume'] = ['value' => (float) $row['volume'], 'weight' => $weight, 'reps' => $reps] + $session;
            }
        }
        return array_values($records);
    }

    private static function exercise(array $row): array
    {
        return [
            'id' => (int) $row['exercise_id'],
            'name' => $row['name'],
            'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
            'deleted' => $row['deleted_at'] !== null,
        ];
    }

    private static function session(array $row): array
    {
        return ['sessionId' => (int) $row['session_id'], 'sessionDate' => $row['session_date']];
    }

    private function query(string $sql, array $params): PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($params);
        return $statement;
    }
}
