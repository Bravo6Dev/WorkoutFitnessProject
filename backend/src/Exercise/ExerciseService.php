<?php

declare(strict_types=1);

namespace App\Exercise;

use App\Http\ApiException;
use App\Http\Validator;
use PDO;
use PDOException;
use PDOStatement;
use Throwable;

final class ExerciseService
{
    private const CATALOG = '
        SELECT e.id, e.name, e.description, e.owner_id, e.deleted_at, e.muscle_group_id,
               m.name AS muscle_group_name
        FROM exercises e JOIN muscle_groups m ON m.id = e.muscle_group_id
        WHERE (e.owner_id IS NULL OR e.owner_id = :owner)
    ';
    private const DUPLICATE = 'An exercise with this name already exists in your library.';

    public function __construct(private readonly PDO $db)
    {
    }

    public function list(int $owner, string $search, ?int $groupId): array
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

        $rows = $this->query($sql . ' ORDER BY lower(e.name), e.id', $params)->fetchAll();
        return array_map($this->format(...), $rows);
    }

    public function show(int $owner, int $id): array
    {
        $row = $this->find($owner, $id);
        return $this->format($row) + ['deleted' => $row['deleted_at'] !== null];
    }

    public function save(int $owner, callable $readInput, ?int $id = null): array
    {
        try {
            return $this->transaction(function () use ($owner, $readInput, $id): array {
                if ($id !== null) {
                    $this->find($owner, $id, writable: true);
                }

                $params = $this->validate($readInput(), $owner, $id);
                if ($id === null) {
                    $id = (int) $this->query(
                        'INSERT INTO exercises (owner_id, name, muscle_group_id, description)
                         VALUES (:owner, :name, :group_id, :description) RETURNING id',
                        $params + ['owner' => $owner],
                    )->fetchColumn();
                } else {
                    $this->query(
                        'UPDATE exercises SET name = :name, muscle_group_id = :group_id,
                         description = :description, updated_at = now() WHERE id = :id',
                        $params + ['id' => $id],
                    );
                }

                return $this->format($this->find($owner, $id));
            });
        } catch (PDOException $error) {
            if ($error->getCode() === '23505') {
                throw ApiException::validation(['name' => self::DUPLICATE]);
            }
            throw $error;
        }
    }

    public function delete(int $owner, int $id): string
    {
        return $this->transaction(function () use ($owner, $id): string {
            $this->find($owner, $id, writable: true);
            $params = ['id' => $id];
            $routines = $this->query(
                'SELECT r.name FROM routine_exercises re JOIN routines r ON r.id = re.routine_id
                 WHERE re.exercise_id = :id ORDER BY lower(r.name), r.id',
                $params,
            )->fetchAll(PDO::FETCH_COLUMN);

            if ($routines !== []) {
                throw new ApiException(
                    409,
                    'conflict',
                    'Remove this exercise from your routines before deleting it.',
                    details: ['routines' => $routines],
                );
            }

            if ($this->query('SELECT 1 FROM session_exercises WHERE exercise_id = :id LIMIT 1', $params)->fetchColumn() !== false) {
                $this->query('UPDATE exercises SET deleted_at = now(), updated_at = now() WHERE id = :id', $params);
                return 'soft';
            }

            $this->query('DELETE FROM exercises WHERE id = :id', $params);
            return 'hard';
        });
    }

    private function validate(array $input, int $owner, ?int $id): array
    {
        $validator = new Validator();
        $name = $validator->string($input['name'] ?? null, 'name', 2, 100);
        $description = $validator->string($input['description'] ?? null, 'description', 1, 500, optional: true);
        $groupId = $input['muscleGroupId'] ?? null;
        if (!is_int($groupId) || $groupId < 1 || $groupId > 2147483647
            || $this->query('SELECT 1 FROM muscle_groups WHERE id = :id', ['id' => $groupId])->fetchColumn() === false) {
            $validator->reject('muscleGroupId', 'Choose a valid muscle group.');
        }

        if ($name !== null && $this->query(
            'SELECT 1 FROM exercises WHERE (owner_id IS NULL OR owner_id = :owner)
             AND deleted_at IS NULL AND lower(name) = lower(:name) AND id <> :id LIMIT 1',
            ['owner' => $owner, 'name' => $name, 'id' => $id ?? 0],
        )->fetchColumn() !== false) {
            $validator->reject('name', self::DUPLICATE);
        }

        $validator->throwIfInvalid();
        return ['name' => $name, 'group_id' => $groupId, 'description' => $description];
    }

    private function find(int $owner, int $id, bool $writable = false): array
    {
        $sql = self::CATALOG . ' AND e.id = :id';
        if ($writable) {
            // Lock the exercise while checking references so foreign-key inserts cannot race a hard delete.
            $sql .= ' AND e.deleted_at IS NULL FOR UPDATE OF e';
        }
        $row = $this->query($sql, ['owner' => $owner, 'id' => $id])->fetch();
        if ($row === false) {
            throw new ApiException(404, 'not_found', 'Exercise not found.');
        }
        if ($writable && $row['owner_id'] === null) {
            throw new ApiException(403, 'forbidden', 'System exercises cannot be modified.');
        }

        return $row;
    }

    private function format(array $row): array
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

    private function query(string $sql, array $params): PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($params);
        return $statement;
    }

    private function transaction(callable $operation): mixed
    {
        $this->db->beginTransaction();
        try {
            $result = $operation();
            $this->db->commit();
            return $result;
        } catch (Throwable $error) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $error;
        }
    }
}
