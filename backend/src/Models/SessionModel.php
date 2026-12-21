<?php

declare(strict_types=1);

namespace App\Models;

use PDO;

final class SessionModel extends Model
{
    public function listForOwner(int $owner): array
    {
        return $this->query(
            'SELECT s.id, s.name, s.session_date, s.notes,
                    COUNT(DISTINCT se.id) AS exercise_count, COUNT(ws.id) AS set_count,
                    COALESCE(SUM(ws.reps), 0) AS rep_count, COALESCE(SUM(ws.weight * ws.reps), 0) AS volume
             FROM workout_sessions s
             LEFT JOIN session_exercises se ON se.session_id = s.id
             LEFT JOIN workout_sets ws ON ws.session_exercise_id = se.id
             WHERE s.owner_id = ?
             GROUP BY s.id
             ORDER BY s.session_date DESC, s.id DESC',
            [$owner],
        )->fetchAll();
    }

    public function detailRows(int $owner, int $id): array
    {
        return $this->query(
            'SELECT s.id, s.name, s.session_date, s.notes, s.created_at,
                    se.id AS entry_id, se.position, e.id AS exercise_id, e.name AS exercise_name,
                    e.owner_id, e.deleted_at, mg.id AS group_id, mg.name AS group_name,
                    ws.id AS set_id, ws.position AS set_position, ws.weight, ws.reps
             FROM workout_sessions s
             LEFT JOIN session_exercises se ON se.session_id = s.id
             LEFT JOIN exercises e ON e.id = se.exercise_id
             LEFT JOIN muscle_groups mg ON mg.id = e.muscle_group_id
             LEFT JOIN workout_sets ws ON ws.session_exercise_id = se.id
             WHERE s.id = ? AND s.owner_id = ? ORDER BY se.position, ws.position',
            [$id, $owner],
        )->fetchAll();
    }

    public function lockForOwner(int $owner, int $id): bool
    {
        return $this->query(
            'SELECT id FROM workout_sessions WHERE id = ? AND owner_id = ? FOR UPDATE',
            [$id, $owner],
        )->fetchColumn() !== false;
    }

    public function linkedExerciseIds(int $id): array
    {
        return $this->query(
            'SELECT exercise_id FROM session_exercises WHERE session_id = ?',
            [$id],
        )->fetchAll(PDO::FETCH_COLUMN);
    }

    public function insert(int $owner, string $name, string $date, ?string $notes): int
    {
        return (int) $this->query(
            'INSERT INTO workout_sessions (owner_id, name, session_date, notes) VALUES (?, ?, ?, ?) RETURNING id',
            [$owner, $name, $date, $notes],
        )->fetchColumn();
    }

    public function update(int $id, string $name, string $date, ?string $notes): void
    {
        $this->query(
            'UPDATE workout_sessions SET name = ?, session_date = ?, notes = ?, updated_at = now() WHERE id = ?',
            [$name, $date, $notes, $id],
        );
    }

    public function deleteExercises(int $id): void
    {
        $this->query('DELETE FROM session_exercises WHERE session_id = ?', [$id]);
    }

    public function insertExercises(int $id, array $exercises): void
    {
        $insertExercise = $this->db->prepare(
            'INSERT INTO session_exercises (session_id, exercise_id, position) VALUES (?, ?, ?) RETURNING id',
        );
        $insertSet = $this->db->prepare(
            'INSERT INTO workout_sets (session_exercise_id, position, weight, reps) VALUES (?, ?, ?, ?)',
        );
        foreach ($exercises as $position => [$exerciseId, $sets]) {
            $insertExercise->execute([$id, $exerciseId, $position + 1]);
            $entryId = (int) $insertExercise->fetchColumn();
            foreach ($sets as $setPosition => [$weight, $reps]) {
                $insertSet->execute([$entryId, $setPosition + 1, $weight, $reps]);
            }
        }
    }

    public function deleteForOwner(int $owner, int $id): bool
    {
        return $this->query(
            'DELETE FROM workout_sessions WHERE id = ? AND owner_id = ?',
            [$id, $owner],
        )->rowCount() !== 0;
    }
}
