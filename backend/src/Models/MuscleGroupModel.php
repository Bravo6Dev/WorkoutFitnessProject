<?php

declare(strict_types=1);

namespace App\Models;

final class MuscleGroupModel extends Model
{
    public function list(): array
    {
        return $this->query('SELECT id, name FROM muscle_groups ORDER BY id')->fetchAll();
    }
}
