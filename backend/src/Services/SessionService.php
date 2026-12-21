<?php

declare(strict_types=1);

namespace App\Services;

use App\Http\ApiException;
use App\Http\Validator;
use App\Models\ExerciseModel;
use App\Models\SessionModel;
use PDO;
use stdClass;
use Throwable;

final class SessionService
{
    public function __construct(
        private readonly PDO $db,
        private readonly SessionModel $sessions,
        private readonly ExerciseModel $exercises,
    ) {
    }

    public function list(int $owner): array
    {
        return $this->sessions->listForOwner($owner);
    }

    public function show(int $owner, int $id): array
    {
        $rows = $this->sessions->detailRows($owner, $id);
        if ($rows === []) {
            throw $this->notFound();
        }

        return $rows;
    }

    public function save(int $owner, array $input, ?int $id = null): array
    {
        $this->db->beginTransaction();
        try {
            $linkedExerciseIds = null;
            if ($id !== null) {
                if (!$this->sessions->lockForOwner($owner, $id)) {
                    throw $this->notFound();
                }

                $linkedExerciseIds = array_map('intval', $this->sessions->linkedExerciseIds($id));
            }

            [$name, $date, $notes, $exercises] = $this->validate($owner, $input, $linkedExerciseIds);
            if ($id === null) {
                $id = $this->sessions->insert($owner, $name, $date, $notes);
            } else {
                $this->sessions->update($id, $name, $date, $notes);
                $this->sessions->deleteExercises($id);
            }

            $this->sessions->insertExercises($id, $exercises);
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
        if (!$this->sessions->deleteForOwner($owner, $id)) {
            throw $this->notFound();
        }
    }

    private function validate(int $owner, array $input, ?array $linkedExerciseIds = null): array
    {
        $validator = new Validator();
        $name = $validator->string($input['name'] ?? null, 'name', 2, 100);
        $date = $validator->date($input['sessionDate'] ?? null, 'sessionDate', date('Y-m-d'));
        $notes = $validator->string($input['notes'] ?? null, 'notes', 0, 1000, optional: true);
        $entries = $this->validateList($validator, $input['exercises'] ?? null, 'exercises', 'exercises');
        $available = $this->lockAvailableExercises($owner, $entries, $linkedExerciseIds ?? []);
        $seen = [];
        $exercises = [];
        foreach ($entries as $index => $entry) {
            $path = "exercises.$index";
            if (!$entry instanceof stdClass) {
                $validator->reject($path, 'Enter an exercise object.');
                continue;
            }
            $exerciseId = $entry->exerciseId ?? null;
            if (!$this->isExerciseId($exerciseId) || !isset($available[$exerciseId])) {
                $validator->reject("$path.exerciseId", 'This exercise is not available.');
            } elseif (isset($seen[$exerciseId])) {
                $validator->reject("$path.exerciseId", 'This exercise is already included.');
            } else {
                $seen[$exerciseId] = true;
            }
            $sets = [];
            foreach ($this->validateList($validator, $entry->sets ?? null, "$path.sets", 'sets') as $setIndex => $set) {
                $setPath = "$path.sets.$setIndex";
                if (!$set instanceof stdClass) {
                    $validator->reject($setPath, 'Enter a set object.');
                    continue;
                }
                $sets[] = [
                    $validator->decimal($set->weight ?? null, "$setPath.weight", 0, 1000),
                    $validator->integer($set->reps ?? null, "$setPath.reps", 1, 100),
                ];
            }
            $exercises[] = [$exerciseId, $sets];
        }
        $message = null;
        if ($linkedExerciseIds === null && ($input['exercises'] ?? null) === []) {
            $message = 'Complete at least one set before finishing the workout.';
            $validator->reject('exercises', $message);
        }
        $validator->throwIfInvalid($message);
        return [$name, $date, $notes, $exercises];
    }

    private function validateList(Validator $validator, mixed $value, string $path, string $label): array
    {
        if (!is_array($value) || count($value) < 1 || count($value) > 50) {
            $validator->reject($path, "Include 1 to 50 $label.");
        }
        return is_array($value) ? array_slice($value, 0, 50) : [];
    }

    private function isExerciseId(mixed $id): bool
    {
        return is_int($id) && $id > 0 && $id <= 2147483647;
    }

    private function lockAvailableExercises(int $owner, array $entries, array $linkedExerciseIds): array
    {
        $ids = [];
        foreach ($entries as $entry) {
            if ($entry instanceof stdClass && $this->isExerciseId($entry->exerciseId ?? null)) {
                $ids[$entry->exerciseId] = $entry->exerciseId;
            }
        }
        $rows = $this->exercises->lockIncludingDeleted($owner, array_values($ids));
        $available = [];
        foreach ($rows as $row) {
            $id = (int) $row['id'];
            if ($row['deleted_at'] === null || in_array($id, $linkedExerciseIds, true)) {
                $available[$id] = true;
            }
        }
        return $available;
    }

    private function notFound(): ApiException
    {
        return new ApiException(404, 'not_found', 'Session not found.');
    }
}
