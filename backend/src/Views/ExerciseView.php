<?php

declare(strict_types=1);

namespace App\Views;

final class ExerciseView
{
    public static function list(array $rows): array
    {
        return array_map(self::summary(...), $rows);
    }

    public static function detail(array $row): array
    {
        return self::summary($row) + ['deleted' => $row['deleted_at'] !== null];
    }

    public static function summary(array $row): array
    {
        $system = $row['owner_id'] === null;
        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'description' => $row['description'],
            'muscleGroup' => ['id' => (int) $row['muscle_group_id'], 'name' => $row['muscle_group_name']],
            'isSystem' => $system,
            'isOwn' => !$system,
        ];
    }

    public static function reference(array $row): array
    {
        return [
            'id' => (int) $row['exercise_id'],
            'name' => $row['exercise_name'],
            'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
            'isSystem' => $row['owner_id'] === null,
            'deleted' => $row['deleted_at'] !== null,
        ];
    }

    public static function deletion(string $mode): array
    {
        return ['mode' => $mode];
    }
}
