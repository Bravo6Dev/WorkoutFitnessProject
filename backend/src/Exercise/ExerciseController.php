<?php

declare(strict_types=1);

namespace App\Exercise;

use App\Auth\TokenAuth;
use App\Http\ApiException;
use App\Http\Request;
use App\Http\Response;

final class ExerciseController
{
    public function __construct(
        private readonly ExerciseService $exercises,
        private readonly TokenAuth $auth,
    ) {
    }

    public function index(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        $search = $request->query('search') ?? '';
        $group = $request->query('muscleGroupId');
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

        Response::json($this->exercises->list($user['id'], $search, $groupId));
    }

    public function show(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->exercises->show($user['id'], $this->exerciseId($id)));
    }

    public function create(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->exercises->save($user['id'], $request->json(...)), 201);
    }

    public function update(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->exercises->save($user['id'], $request->json(...), $this->exerciseId($id)));
    }

    public function delete(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        Response::json(['mode' => $this->exercises->delete($user['id'], $this->exerciseId($id))]);
    }

    private static function positiveId(mixed $value): int|false
    {
        if (!is_string($value)) {
            return false;
        }

        return filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 2147483647]]);
    }

    private function exerciseId(string $value): int
    {
        $id = self::positiveId($value);
        if ($id === false) {
            throw new ApiException(404, 'not_found', 'Exercise not found.');
        }

        return $id;
    }
}
