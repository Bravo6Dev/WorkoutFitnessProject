<?php

declare(strict_types=1);

namespace App\Views;

final class MuscleGroupView
{
    public static function list(array $rows): array
    {
        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
        ], $rows);
    }
}
