<?php

declare(strict_types=1);

namespace App\Routine;

use App\Auth\TokenAuth;
use App\Http\ApiException;
use App\Http\Request;
use App\Http\Response;

final class RoutineController
{
    public function __construct(
        private readonly RoutineService $routines,
        private readonly TokenAuth $auth,
    ) {
    }

    public function index(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->routines->list($user['id']));
    }

    public function show(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->routines->show($user['id'], $this->routineId($id)));
    }

    public function create(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->routines->save($user['id'], fn () => $request->json(associative: false)), 201);
    }

    public function update(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->routines->save($user['id'], fn () => $request->json(associative: false), $this->routineId($id)));
    }

    public function delete(Request $request, string $id): void
    {
        $user = $this->auth->requireUser($request);
        $this->routines->delete($user['id'], $this->routineId($id));
        Response::noContent();
    }

    private function routineId(string $id): int
    {
        if (!preg_match('/^[1-9][0-9]*$/D', $id) || (float) $id > 2147483647) {
            throw new ApiException(404, 'not_found', 'Routine not found.');
        }

        return (int) $id;
    }
}
