<?php

declare(strict_types=1);

namespace App\Services;

use App\Http\ApiException;
use App\Http\Validator;
use App\Models\ExerciseModel;
use App\Models\MuscleGroupModel;
use PDO;
use PDOException;
use Throwable;

final class ExerciseService
{
    private const DUPLICATE = 'An exercise with this name already exists in your library.';

    public function __construct(
        private readonly PDO $db,
        private readonly ExerciseModel $exercises,
        private readonly MuscleGroupModel $muscleGroups,
    ) {
    }

    public function list(int $owner, mixed $search, mixed $group): array
    {
        $search ??= '';
        $groupId = $group === null || $group === '' ? null : self::positiveId($group);
        $fields = [];
        if (!is_string($search) || !mb_check_encoding($search, 'UTF-8') || str_contains($search, "\0")) {
            $fields['search'] = 'Enter valid search text.';
        }
        if ($groupId === false) {
            $fields['muscleGroupId'] = 'Choose a valid muscle group.';
        }
        if ($fields !== []) {
            throw ApiException::validation($fields);
        }

        return $this->exercises->listForOwner($owner, $search, $groupId);
    }

    public function show(int $owner, int $id): array
    {
        $row = $this->exercises->findForOwner($owner, $id);
        if ($row === false) {
            throw $this->notFound();
        }

        return $row;
    }

    public function save(int $owner, callable $readInput, ?int $id = null): array
    {
        try {
            return $this->transaction(function () use ($owner, $readInput, $id): array {
                if ($id !== null) {
                    $this->lockWritable($owner, $id);
                }

                [$name, $groupId, $description] = $this->validate($readInput(), $owner, $id);
                if ($id === null) {
                    $id = $this->exercises->insert($owner, $name, $groupId, $description);
                } else {
                    $this->exercises->update($id, $name, $groupId, $description);
                }

                return $this->show($owner, $id);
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
            $this->lockWritable($owner, $id);
            $routines = $this->exercises->routineNames($id);

            if ($routines !== []) {
                throw new ApiException(
                    409,
                    'conflict',
                    'Remove this exercise from your routines before deleting it.',
                    details: ['routines' => $routines],
                );
            }

            if ($this->exercises->hasSessionReferences($id)) {
                $this->exercises->softDelete($id);
                return 'soft';
            }

            $this->exercises->hardDelete($id);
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
            || !$this->muscleGroups->exists($groupId)) {
            $validator->reject('muscleGroupId', 'Choose a valid muscle group.');
        }

        if ($name !== null && $this->exercises->nameExists($owner, $name, $id ?? 0)) {
            $validator->reject('name', self::DUPLICATE);
        }

        $validator->throwIfInvalid();
        return [$name, $groupId, $description];
    }

    private function lockWritable(int $owner, int $id): void
    {
        $row = $this->exercises->lockForWrite($owner, $id);
        if ($row === false) {
            throw $this->notFound();
        }
        if ($row['owner_id'] === null) {
            throw new ApiException(403, 'forbidden', 'System exercises cannot be modified.');
        }
    }

    private static function positiveId(mixed $value): int|false
    {
        if (!is_string($value)) {
            return false;
        }

        return filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 2147483647]]);
    }

    private function notFound(): ApiException
    {
        return new ApiException(404, 'not_found', 'Exercise not found.');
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
