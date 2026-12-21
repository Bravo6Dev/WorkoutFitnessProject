<?php

declare(strict_types=1);

namespace App\Models;

final class RoutineModel extends Model
{
    public function listForOwner(int $owner): array
    {
        return $this->query(
            'SELECT r.id, r.name, r.description, r.updated_at,
                    count(DISTINCT re.id) AS exercise_count, count(rs.id) AS set_count
             FROM routines r
             LEFT JOIN routine_exercises re ON re.routine_id = r.id
             LEFT JOIN routine_sets rs ON rs.routine_exercise_id = re.id
             WHERE r.owner_id = :owner
             GROUP BY r.id ORDER BY r.updated_at DESC, r.id DESC',
            ['owner' => $owner],
        )->fetchAll();
    }

    public function detailRows(int $owner, int $id): array
    {
        return $this->query(
            'SELECT r.id, r.name, r.description, re.id AS entry_id, re.position, re.rest_seconds,
                    e.id AS exercise_id, e.name AS exercise_name, e.owner_id, e.deleted_at,
                    m.id AS group_id, m.name AS group_name,
                    rs.position AS set_position, rs.target_weight, rs.target_reps
             FROM routines r
             LEFT JOIN routine_exercises re ON re.routine_id = r.id
             LEFT JOIN exercises e ON e.id = re.exercise_id
             LEFT JOIN muscle_groups m ON m.id = e.muscle_group_id
             LEFT JOIN routine_sets rs ON rs.routine_exercise_id = re.id
             WHERE r.id = :id AND r.owner_id = :owner
             ORDER BY re.position, rs.position',
            ['id' => $id, 'owner' => $owner],
        )->fetchAll();
    }

    public function lockForOwner(int $owner, int $id): bool
    {
        return $this->query(
            'SELECT id FROM routines WHERE id = :id AND owner_id = :owner FOR UPDATE',
            ['id' => $id, 'owner' => $owner],
        )->fetchColumn() !== false;
    }

    public function insert(int $owner, string $name, ?string $description): int
    {
        return (int) $this->query(
            'INSERT INTO routines (owner_id, name, description) VALUES (:owner, :name, :description) RETURNING id',
            ['name' => $name, 'description' => $description, 'owner' => $owner],
        )->fetchColumn();
    }

    public function update(int $id, string $name, ?string $description): void
    {
        $this->query(
            'UPDATE routines SET name = :name, description = :description, updated_at = clock_timestamp() WHERE id = :id',
            ['name' => $name, 'description' => $description, 'id' => $id],
        );
    }

    public function deleteExercises(int $id): void
    {
        $this->query('DELETE FROM routine_exercises WHERE routine_id = :id', ['id' => $id]);
    }

    public function insertExercises(int $id, array $exercises): void
    {
        $insertExercise = $this->db->prepare(
            'INSERT INTO routine_exercises (routine_id, exercise_id, position, rest_seconds) VALUES (?, ?, ?, ?) RETURNING id',
        );
        $insertSet = $this->db->prepare(
            'INSERT INTO routine_sets (routine_exercise_id, position, target_weight, target_reps) VALUES (?, ?, ?, ?)',
        );
        foreach ($exercises as $index => [$exerciseId, $restSeconds, $sets]) {
            $insertExercise->execute([$id, $exerciseId, $index + 1, $restSeconds]);
            $entry = $insertExercise->fetchColumn();
            foreach ($sets as $setIndex => [$weight, $reps]) {
                $insertSet->execute([$entry, $setIndex + 1, $weight, $reps]);
            }
        }
    }

    public function deleteForOwner(int $owner, int $id): bool
    {
        return $this->query(
            'DELETE FROM routines WHERE id = :id AND owner_id = :owner',
            ['id' => $id, 'owner' => $owner],
        )->rowCount() !== 0;
    }
}
