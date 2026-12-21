<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Services\RoutineService;
use App\Views\RoutineView;

final class RoutineController extends Controller
{
    public function __construct(
        private readonly RoutineService $routines,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $request): void
    {
        $user = $this->user($request);
        Response::json(RoutineView::list($this->routines->list($user['id'])));
    }

    public function show(Request $request, string $id): void
    {
        $user = $this->user($request);
        $routineId = $this->parseId($id, 'Routine not found.');
        Response::json(RoutineView::detail($routineId, $this->routines->show($user['id'], $routineId)));
    }

    public function create(Request $request): void
    {
        $user = $this->user($request);
        $rows = $this->routines->save($user['id'], fn () => $request->json(associative: false));
        Response::json(RoutineView::detail((int) $rows[0]['id'], $rows), 201);
    }

    public function update(Request $request, string $id): void
    {
        $user = $this->user($request);
        $routineId = $this->parseId($id, 'Routine not found.');
        $rows = $this->routines->save($user['id'], fn () => $request->json(associative: false), $routineId);
        Response::json(RoutineView::detail($routineId, $rows));
    }

    public function delete(Request $request, string $id): void
    {
        $user = $this->user($request);
        $this->routines->delete($user['id'], $this->parseId($id, 'Routine not found.'));
        Response::noContent();
    }
}
