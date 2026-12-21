<?php

declare(strict_types=1);

namespace App\Views;

final class RoutineView
{
    public static function list(array $rows): array
    {
        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'description' => $row['description'],
            'exerciseCount' => (int) $row['exercise_count'],
            'setCount' => (int) $row['set_count'],
            'updatedAt' => (new \DateTimeImmutable($row['updated_at']))->format(DATE_ATOM),
        ], $rows);
    }

    public static function detail(int $id, array $rows): array
    {
        $exercises = [];
        foreach ($rows as $row) {
            if ($row['entry_id'] === null) {
                continue;
            }
            $entry = (int) $row['entry_id'];
            $exercises[$entry] ??= [
                'id' => $entry,
                'position' => (int) $row['position'],
                'restSeconds' => (int) $row['rest_seconds'],
                'exercise' => [
                    'id' => (int) $row['exercise_id'],
                    'name' => $row['exercise_name'],
                    'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
                    'isSystem' => $row['owner_id'] === null,
                    'deleted' => $row['deleted_at'] !== null,
                ],
                'sets' => [],
            ];
            if ($row['set_position'] !== null) {
                $exercises[$entry]['sets'][] = [
                    'position' => (int) $row['set_position'],
                    'targetWeight' => (float) $row['target_weight'],
                    'targetReps' => (int) $row['target_reps'],
                ];
            }
        }

        return ['id' => $id, 'name' => $rows[0]['name'], 'description' => $rows[0]['description'], 'exercises' => array_values($exercises)];
    }
}
