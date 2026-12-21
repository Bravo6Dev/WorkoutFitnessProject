<?php

declare(strict_types=1);

namespace App\Views;

final class StatsView
{
    public static function stats(array $results): array
    {
        $totals = $results['totals'];
        $exercises = [];
        foreach ($results['progression'] as $row) {
            $exerciseId = (int) $row['exercise_id'];
            $exercises[$exerciseId] ??= ['exercise' => self::exercise($row), 'points' => []];
            $exercises[$exerciseId]['points'][] = self::session($row) + [
                'maxWeight' => (float) $row['max_weight'],
                'volume' => (float) $row['volume'],
            ];
        }

        return [
            'range' => ['from' => $results['from'], 'to' => $results['to']],
            'totals' => [
                'sessions' => (int) $totals['sessions'],
                'sets' => (int) $totals['sets'],
                'reps' => (int) $totals['reps'],
                'volume' => (float) $totals['volume'],
            ],
            'weekly' => array_map(static fn (array $row): array => [
                'weekStart' => $row['week_start'],
                'sessions' => (int) $row['sessions'],
                'volume' => (float) $row['volume'],
            ], $results['weekly']),
            'exercises' => array_values($exercises),
        ];
    }

    public static function records(array $rows): array
    {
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

    public static function exercise(array $row): array
    {
        return [
            'id' => (int) $row['exercise_id'],
            'name' => $row['name'],
            'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
            'deleted' => $row['deleted_at'] !== null,
        ];
    }

    public static function session(array $row): array
    {
        return ['sessionId' => (int) $row['session_id'], 'sessionDate' => $row['session_date']];
    }
}
