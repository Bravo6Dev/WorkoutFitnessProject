<?php

declare(strict_types=1);

namespace App\Session;

use App\Http\ApiException;
use App\Http\Validator;
use DateTimeImmutable;
use PDO;
use PDOStatement;
use stdClass;
use Throwable;

final class SessionService
{
    public function __construct(private readonly PDO $db)
    {
    }

    public function create(int $owner, array $input): array
    {
        return $this->transaction(function () use ($owner, $input): array {
            [$name, $date, $notes, $exercises] = $this->validate($owner, $input);
            $id = (int) $this->query(
                'INSERT INTO workout_sessions (owner_id, name, session_date, notes) VALUES (?, ?, ?, ?) RETURNING id',
                [$owner, $name, $date, $notes],
            )->fetchColumn();
            $this->insertExercises($id, $exercises);
            return $this->show($owner, $id);
        });
    }

    public function index(int $owner): array
    {
        $rows = $this->query(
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

        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'sessionDate' => $row['session_date'],
            'notes' => $row['notes'],
            'exerciseCount' => (int) $row['exercise_count'],
            'setCount' => (int) $row['set_count'],
            'repCount' => (int) $row['rep_count'],
            'volume' => (float) $row['volume'],
        ], $rows);
    }

    public function update(int $owner, int $id, array $input): array
    {
        return $this->transaction(function () use ($owner, $id, $input): array {
            if ($this->query('SELECT id FROM workout_sessions WHERE id = ? AND owner_id = ? FOR UPDATE', [$id, $owner])->fetchColumn() === false) {
                throw new ApiException(404, 'not_found', 'Session not found.');
            }

            $linkedExerciseIds = $this->query('SELECT exercise_id FROM session_exercises WHERE session_id = ?', [$id])->fetchAll(PDO::FETCH_COLUMN);
            [$name, $date, $notes, $exercises] = $this->validate($owner, $input, array_map('intval', $linkedExerciseIds));
            $this->query(
                'UPDATE workout_sessions SET name = ?, session_date = ?, notes = ?, updated_at = now() WHERE id = ?',
                [$name, $date, $notes, $id],
            );
            $this->query('DELETE FROM session_exercises WHERE session_id = ?', [$id]);
            $this->insertExercises($id, $exercises);
            return $this->show($owner, $id);
        });
    }

    public function delete(int $owner, int $id): void
    {
        if ($this->query('DELETE FROM workout_sessions WHERE id = ? AND owner_id = ?', [$id, $owner])->rowCount() === 0) {
            throw new ApiException(404, 'not_found', 'Session not found.');
        }
    }

    public function show(int $owner, int $id): array
    {
        $rows = $this->query(
            'SELECT s.name, s.session_date, s.notes, s.created_at,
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
        if ($rows === []) {
            throw new ApiException(404, 'not_found', 'Session not found.');
        }

        $exercises = [];
        $volume = 0;
        $setCount = 0;
        $repCount = 0;
        foreach ($rows as $row) {
            if ($row['entry_id'] === null) {
                continue;
            }
            $entryId = (int) $row['entry_id'];
            $exercises[$entryId] ??= [
                'id' => $entryId,
                'position' => (int) $row['position'],
                'exercise' => [
                    'id' => (int) $row['exercise_id'],
                    'name' => $row['exercise_name'],
                    'muscleGroup' => ['id' => (int) $row['group_id'], 'name' => $row['group_name']],
                    'isSystem' => $row['owner_id'] === null,
                    'deleted' => $row['deleted_at'] !== null,
                ],
                'sets' => [],
                'volume' => 0,
            ];
            if ($row['set_id'] === null) {
                continue;
            }
            $weight = (float) $row['weight'];
            $reps = (int) $row['reps'];
            $setVolume = (int) round($weight * 100) * $reps;
            $exercises[$entryId]['sets'][] = [
                'id' => (int) $row['set_id'], 'position' => (int) $row['set_position'],
                'weight' => $weight, 'reps' => $reps, 'volume' => $setVolume / 100,
            ];
            $exercises[$entryId]['volume'] += $setVolume;
            $volume += $setVolume;
            $repCount += $reps;
            $setCount++;
        }
        $exercises = array_map(static fn (array $entry): array => array_replace($entry, ['volume' => $entry['volume'] / 100]), $exercises);

        return [
            'id' => $id, 'name' => $rows[0]['name'], 'sessionDate' => $rows[0]['session_date'], 'notes' => $rows[0]['notes'],
            'createdAt' => (new DateTimeImmutable($rows[0]['created_at']))->format(DATE_ATOM),
            'exercises' => array_values($exercises), 'volume' => $volume / 100, 'setCount' => $setCount, 'repCount' => $repCount,
        ];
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
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        $rows = $this->query(
            "SELECT id, deleted_at FROM exercises WHERE (owner_id IS NULL OR owner_id = ?)
             AND id IN ($placeholders) ORDER BY id FOR SHARE",
            [$owner, ...array_values($ids)],
        )->fetchAll();
        $available = [];
        foreach ($rows as $row) {
            $id = (int) $row['id'];
            if ($row['deleted_at'] === null || in_array($id, $linkedExerciseIds, true)) {
                $available[$id] = true;
            }
        }
        return $available;
    }

    private function insertExercises(int $id, array $exercises): void
    {
        $insertExercise = $this->db->prepare('INSERT INTO session_exercises (session_id, exercise_id, position) VALUES (?, ?, ?) RETURNING id');
        $insertSet = $this->db->prepare('INSERT INTO workout_sets (session_exercise_id, position, weight, reps) VALUES (?, ?, ?, ?)');
        foreach ($exercises as $position => [$exerciseId, $sets]) {
            $insertExercise->execute([$id, $exerciseId, $position + 1]);
            $entryId = (int) $insertExercise->fetchColumn();
            foreach ($sets as $setPosition => [$weight, $reps]) {
                $insertSet->execute([$entryId, $setPosition + 1, $weight, $reps]);
            }
        }
    }

    private function query(string $sql, array $params): PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($params);
        return $statement;
    }

    private function transaction(callable $operation): array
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
