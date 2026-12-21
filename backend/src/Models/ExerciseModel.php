<?php

declare(strict_types=1);

namespace App\Models;

use PDO;

final class ExerciseModel extends Model
{
    private const CATALOG = '
        SELECT e.id, e.name, e.description, e.owner_id, e.deleted_at, e.muscle_group_id,
               m.name AS muscle_group_name
        FROM exercises e JOIN muscle_groups m ON m.id = e.muscle_group_id
        WHERE (e.owner_id IS NULL OR e.owner_id = :owner)
    ';

    public function lockAvailable(int $owner, array $ids): array
    {
        return $this->lockRows($owner, $ids, includeDeleted: false);
    }

    public function lockIncludingDeleted(int $owner, array $ids): array
    {
        return $this->lockRows($owner, $ids, includeDeleted: true);
    }

    private function lockRows(int $owner, array $ids, bool $includeDeleted): array
    {
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        $columns = $includeDeleted ? 'id, deleted_at' : 'id';
        $activeOnly = $includeDeleted ? '' : ' AND deleted_at IS NULL';
        return $this->query(
            "SELECT $columns FROM exercises WHERE (owner_id IS NULL OR owner_id = ?)$activeOnly
             AND id IN ($placeholders) ORDER BY id FOR SHARE",
            [$owner, ...$ids],
        )->fetchAll($includeDeleted ? PDO::FETCH_ASSOC : PDO::FETCH_COLUMN);
    }

    public function listForOwner(int $owner, string $search, ?int $groupId): array
    {
        $sql = self::CATALOG . ' AND e.deleted_at IS NULL';
        $params = ['owner' => $owner];
        if ($search !== '') {
            $sql .= ' AND strpos(lower(e.name), lower(:search)) > 0';
            $params['search'] = $search;
        }
        if ($groupId !== null) {
            $sql .= ' AND e.muscle_group_id = :group_id';
            $params['group_id'] = $groupId;
        }

        return $this->query($sql . ' ORDER BY lower(e.name), e.id', $params)->fetchAll();
    }

    public function findForOwner(int $owner, int $id): array|false
    {
        return $this->query(
            self::CATALOG . ' AND e.id = :id',
            ['owner' => $owner, 'id' => $id],
        )->fetch();
    }

    public function lockForWrite(int $owner, int $id): array|false
    {
        // Hold the lock while checking references so foreign-key inserts cannot race a hard delete.
        return $this->query(
            self::CATALOG . ' AND e.id = :id AND e.deleted_at IS NULL FOR UPDATE OF e',
            ['owner' => $owner, 'id' => $id],
        )->fetch();
    }

    public function insert(int $owner, string $name, int $groupId, ?string $description): int
    {
        return (int) $this->query(
            'INSERT INTO exercises (owner_id, name, muscle_group_id, description)
             VALUES (:owner, :name, :group_id, :description) RETURNING id',
            ['owner' => $owner, 'name' => $name, 'group_id' => $groupId, 'description' => $description],
        )->fetchColumn();
    }

    public function update(int $id, string $name, int $groupId, ?string $description): void
    {
        $this->query(
            'UPDATE exercises SET name = :name, muscle_group_id = :group_id,
             description = :description, updated_at = now() WHERE id = :id',
            ['id' => $id, 'name' => $name, 'group_id' => $groupId, 'description' => $description],
        );
    }

    public function nameExists(int $owner, string $name, int $excludedId): bool
    {
        return $this->query(
            'SELECT 1 FROM exercises WHERE (owner_id IS NULL OR owner_id = :owner)
             AND deleted_at IS NULL AND lower(name) = lower(:name) AND id <> :id LIMIT 1',
            ['owner' => $owner, 'name' => $name, 'id' => $excludedId],
        )->fetchColumn() !== false;
    }

    public function routineNames(int $id): array
    {
        return $this->query(
            'SELECT r.name FROM routine_exercises re JOIN routines r ON r.id = re.routine_id
             WHERE re.exercise_id = :id ORDER BY lower(r.name), r.id',
            ['id' => $id],
        )->fetchAll(PDO::FETCH_COLUMN);
    }

    public function hasSessionReferences(int $id): bool
    {
        return $this->query(
            'SELECT 1 FROM session_exercises WHERE exercise_id = :id LIMIT 1',
            ['id' => $id],
        )->fetchColumn() !== false;
    }

    public function softDelete(int $id): void
    {
        $this->query('UPDATE exercises SET deleted_at = now(), updated_at = now() WHERE id = :id', ['id' => $id]);
    }

    public function hardDelete(int $id): void
    {
        $this->query('DELETE FROM exercises WHERE id = :id', ['id' => $id]);
    }
}
