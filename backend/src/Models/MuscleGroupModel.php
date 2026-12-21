<?php

declare(strict_types=1);

namespace App\Models;

final class MuscleGroupModel extends Model
{
    public function list(): array
    {
        return $this->query('SELECT id, name FROM muscle_groups ORDER BY id')->fetchAll();
    }

    public function exists(int $id): bool
    {
        return $this->query('SELECT 1 FROM muscle_groups WHERE id = :id', ['id' => $id])->fetchColumn() !== false;
    }
}
