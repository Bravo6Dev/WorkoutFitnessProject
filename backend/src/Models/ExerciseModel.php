<?php

declare(strict_types=1);

namespace App\Models;

use PDO;

final class ExerciseModel extends Model
{
    public function lockAvailable(int $owner, array $ids): array
    {
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        return $this->query(
            "SELECT id FROM exercises WHERE (owner_id IS NULL OR owner_id = ?) AND deleted_at IS NULL
             AND id IN ($placeholders) ORDER BY id FOR SHARE",
            [$owner, ...$ids],
        )->fetchAll(PDO::FETCH_COLUMN);
    }
}
