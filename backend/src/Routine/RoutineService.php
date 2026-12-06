<?php

declare(strict_types=1);

namespace App\Routine;

use App\Http\ApiException;
use App\Http\Validator;
use PDO;
use PDOStatement;
use stdClass;
use Throwable;

final class RoutineService
{
    private const UNAVAILABLE_EXERCISE = 'This exercise is not available.';

    public function __construct(private readonly PDO $db)
    {
    }

    public function list(int $owner): array
    {
        $rows = $this->query(
            'SELECT r.id, r.name, r.description, r.updated_at,
                    count(DISTINCT re.id) AS exercise_count, count(rs.id) AS set_count
             FROM routines r
             LEFT JOIN routine_exercises re ON re.routine_id = r.id
             LEFT JOIN routine_sets rs ON rs.routine_exercise_id = re.id
             WHERE r.owner_id = :owner
             GROUP BY r.id ORDER BY r.updated_at DESC, r.id DESC',
            ['owner' => $owner],
        )->fetchAll();

        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'description' => $row['description'],
            'exerciseCount' => (int) $row['exercise_count'],
            'setCount' => (int) $row['set_count'],
            'updatedAt' => (new \DateTimeImmutable($row['updated_at']))->format(DATE_ATOM),
        ], $rows);
    }

    public function show(int $owner, int $id): array
    {
        $rows = $this->query(
            'SELECT r.name, r.description, re.id AS entry_id, re.position, re.rest_seconds,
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
        if ($rows === []) {
            throw $this->notFound();
        }

        $exercises = [];
        foreach ($rows as $row) {
            if ($row['entry_id'] === null) {
                continue;
            }
            $entry = (int) $row['entry_id'];
            $exercises[$entry] ??= [
                'id' => $entry,
                'position' => (int) $row['position'],
                'restSeconds' => (int) $row['rest_seconds'],
                'exercise' => [
                    'id' => (int) $row['exercise_id'],
                    'name' => $row['exercise_name'],
                    'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
                    'isSystem' => $row['owner_id'] === null,
                    'deleted' => $row['deleted_at'] !== null,
                ],
                'sets' => [],
            ];
            if ($row['set_position'] !== null) {
                $exercises[$entry]['sets'][] = [
                    'position' => (int) $row['set_position'],
                    'targetWeight' => (float) $row['target_weight'],
                    'targetReps' => (int) $row['target_reps'],
                ];
            }
        }

        return ['id' => $id, 'name' => $rows[0]['name'], 'description' => $rows[0]['description'], 'exercises' => array_values($exercises)];
    }

    public function save(int $owner, callable $readInput, ?int $id = null): array
    {
        $this->db->beginTransaction();
        try {
            if ($id !== null && $this->query(
                'SELECT id FROM routines WHERE id = :id AND owner_id = :owner FOR UPDATE',
                ['id' => $id, 'owner' => $owner],
            )->fetchColumn() === false) {
                throw $this->notFound();
            }

            [$name, $description, $exercises] = $this->validate($owner, $readInput());
            $values = ['name' => $name, 'description' => $description];
            if ($id === null) {
                $id = (int) $this->query(
                    'INSERT INTO routines (owner_id, name, description) VALUES (:owner, :name, :description) RETURNING id',
                    $values + ['owner' => $owner],
                )->fetchColumn();
            } else {
                $this->query(
                    'UPDATE routines SET name = :name, description = :description, updated_at = clock_timestamp() WHERE id = :id',
                    $values + ['id' => $id],
                );
                $this->query('DELETE FROM routine_exercises WHERE routine_id = :id', ['id' => $id]);
            }

            $this->insertExercises($id, $exercises);
            $routine = $this->show($owner, $id);
            $this->db->commit();
            return $routine;
        } catch (Throwable $error) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $error;
        }
    }

    public function delete(int $owner, int $id): void
    {
        if ($this->query('DELETE FROM routines WHERE id = :id AND owner_id = :owner', ['id' => $id, 'owner' => $owner])->rowCount() === 0) {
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
        $available = $this->lockAvailableExercises($owner, array_values($ids));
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

    private function lockAvailableExercises(int $owner, array $ids): array
    {
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        $rows = $this->query(
            "SELECT id FROM exercises WHERE (owner_id IS NULL OR owner_id = ?) AND deleted_at IS NULL
             AND id IN ($placeholders) ORDER BY id FOR SHARE",
            [$owner, ...$ids],
        )->fetchAll(PDO::FETCH_COLUMN);

        return array_fill_keys($rows, true);
    }

    private function insertExercises(int $id, array $exercises): void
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

    private function notFound(): ApiException
    {
        return new ApiException(404, 'not_found', 'Routine not found.');
    }

    private function query(string $sql, array $params): PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($params);
        return $statement;
    }
}
