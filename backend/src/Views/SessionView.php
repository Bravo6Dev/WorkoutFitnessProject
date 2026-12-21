<?php

declare(strict_types=1);

namespace App\Views;

use DateTimeImmutable;

final class SessionView
{
    public static function list(array $rows): array
    {
        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'sessionDate' => $row['session_date'],
            'notes' => $row['notes'],
            'exerciseCount' => (int) $row['exercise_count'],
            'setCount' => (int) $row['set_count'],
            'repCount' => (int) $row['rep_count'],
            'volume' => (float) $row['volume'],
        ], $rows);
    }

    public static function detail(int $id, array $rows): array
    {
        $exercises = [];
        $volume = 0;
        $setCount = 0;
        $repCount = 0;
        foreach ($rows as $row) {
            if ($row['entry_id'] === null) {
                continue;
            }
            $entryId = (int) $row['entry_id'];
            $exercises[$entryId] ??= [
                'id' => $entryId,
                'position' => (int) $row['position'],
                'exercise' => [
                    'id' => (int) $row['exercise_id'],
                    'name' => $row['exercise_name'],
                    'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
                    'isSystem' => $row['owner_id'] === null,
                    'deleted' => $row['deleted_at'] !== null,
                ],
                'sets' => [],
                'volume' => 0,
            ];
            if ($row['set_id'] === null) {
                continue;
            }
            $weight = (float) $row['weight'];
            $reps = (int) $row['reps'];
            $setVolume = (int) round($weight * 100) * $reps;
            $exercises[$entryId]['sets'][] = [
                'id' => (int) $row['set_id'], 'position' => (int) $row['set_position'],
                'weight' => $weight, 'reps' => $reps, 'volume' => $setVolume / 100,
            ];
            $exercises[$entryId]['volume'] += $setVolume;
            $volume += $setVolume;
            $repCount += $reps;
            $setCount++;
        }
        $exercises = array_map(static fn (array $entry): array => array_replace($entry, ['volume' => $entry['volume'] / 100]), $exercises);

        return [
            'id' => $id, 'name' => $rows[0]['name'], 'sessionDate' => $rows[0]['session_date'], 'notes' => $rows[0]['notes'],
            'createdAt' => (new DateTimeImmutable($rows[0]['created_at']))->format(DATE_ATOM),
            'exercises' => array_values($exercises), 'volume' => $volume / 100, 'setCount' => $setCount, 'repCount' => $repCount,
        ];
    }
}
