<?php

declare(strict_types=1);

namespace App\Services;

use App\Http\ApiException;
use App\Http\Validator;
use App\Models\ExerciseModel;
use App\Models\RoutineModel;
use PDO;
use stdClass;
use Throwable;

final class RoutineService
{
    private const UNAVAILABLE_EXERCISE = 'This exercise is not available.';

    public function __construct(
        private readonly PDO $db,
        private readonly RoutineModel $routines,
        private readonly ExerciseModel $exercises,
    ) {
    }

    public function list(int $owner): array
    {
        return $this->routines->listForOwner($owner);
    }

    public function show(int $owner, int $id): array
    {
        $rows = $this->routines->detailRows($owner, $id);
        if ($rows === []) {
            throw $this->notFound();
        }

        return $rows;
    }

    public function save(int $owner, callable $readInput, ?int $id = null): array
    {
        $this->db->beginTransaction();
        try {
            if ($id !== null && !$this->routines->lockForOwner($owner, $id)) {
                throw $this->notFound();
            }

            [$name, $description, $exercises] = $this->validate($owner, $readInput());
            if ($id === null) {
                $id = $this->routines->insert($owner, $name, $description);
            } else {
                $this->routines->update($id, $name, $description);
                $this->routines->deleteExercises($id);
            }

            $this->routines->insertExercises($id, $exercises);
            $rows = $this->show($owner, $id);
            $this->db->commit();
            return $rows;
        } catch (Throwable $error) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $error;
        }
    }

    public function delete(int $owner, int $id): void
    {
        if (!$this->routines->deleteForOwner($owner, $id)) {
            throw $this->notFound();
        }
    }

    private function validate(int $owner, array $input): array
    {
        $validator = new Validator();
        $name = $validator->string($input['name'] ?? null, 'name', 2, 100);
        $description = $validator->string($input['description'] ?? null, 'description', 1, 1000, optional: true);
        $entries = $this->validateList($validator, $input['exercises'] ?? null, 'exercises', 'exercises');
        $ids = [];
        foreach ($entries as $entry) {
            if ($entry instanceof stdClass && $this->isExerciseId($entry->exerciseId ?? null)) {
                $ids[$entry->exerciseId] = $entry->exerciseId;
            }
        }
        $available = array_fill_keys($this->exercises->lockAvailable($owner, array_values($ids)), true);
        $seen = [];
        $exercises = [];
        foreach ($entries as $index => $entry) {
            $path = "exercises.$index";
            if (!$entry instanceof stdClass) {
                $validator->reject($path, 'Enter a valid exercise.');
                continue;
            }

            $exerciseId = $entry->exerciseId ?? null;
            if (!$this->isExerciseId($exerciseId) || !isset($available[$exerciseId])) {
                $validator->reject("$path.exerciseId", self::UNAVAILABLE_EXERCISE);
            } elseif (isset($seen[$exerciseId])) {
                $validator->reject("$path.exerciseId", 'This exercise is already in the routine.');
            } else {
                $seen[$exerciseId] = true;
            }

            $rest = property_exists($entry, 'restSeconds') ? $entry->restSeconds : 120;
            $restSeconds = $validator->integer($rest, "$path.restSeconds", 0, 600);
            $sets = [];
            foreach ($this->validateList($validator, $entry->sets ?? null, "$path.sets", 'sets') as $setIndex => $set) {
                $setPath = "$path.sets.$setIndex";
                if (!$set instanceof stdClass) {
                    $validator->reject($setPath, 'Enter a valid set.');
                    continue;
                }
                $sets[] = [
                    $validator->decimal($set->targetWeight ?? null, "$setPath.targetWeight", 0, 1000),
                    $validator->integer($set->targetReps ?? null, "$setPath.targetReps", 1, 100),
                ];
            }
            $exercises[] = [$exerciseId, $restSeconds, $sets];
        }

        $validator->throwIfInvalid();
        return [$name, $description, $exercises];
    }

    private function validateList(Validator $validator, mixed $value, string $path, string $label): array
    {
        if (!is_array($value) || count($value) < 1 || count($value) > 50) {
            $validator->reject($path, "Enter 1 to 50 $label.");
            return [];
        }

        return $value;
    }

    private function isExerciseId(mixed $value): bool
    {
        return is_int($value) && $value >= 1 && $value <= 2147483647;
    }

    private function notFound(): ApiException
    {
        return new ApiException(404, 'not_found', 'Routine not found.');
    }
}
