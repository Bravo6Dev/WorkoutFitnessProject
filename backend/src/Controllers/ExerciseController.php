<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Services\ExerciseService;
use App\Views\ExerciseView;

final class ExerciseController extends Controller
{
    public function __construct(
        private readonly ExerciseService $exercises,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $request): void
    {
        $user = $this->user($request);
        $rows = $this->exercises->list($user['id'], $request->query('search'), $request->query('muscleGroupId'));
        Response::json(ExerciseView::list($rows));
    }

    public function show(Request $request, string $id): void
    {
        $user = $this->user($request);
        $exerciseId = $this->parseId($id, 'Exercise not found.');
        Response::json(ExerciseView::detail($this->exercises->show($user['id'], $exerciseId)));
    }

    public function create(Request $request): void
    {
        $user = $this->user($request);
        Response::json(ExerciseView::summary($this->exercises->save($user['id'], $request->json(...))), 201);
    }

    public function update(Request $request, string $id): void
    {
        $user = $this->user($request);
        $exerciseId = $this->parseId($id, 'Exercise not found.');
        Response::json(ExerciseView::summary($this->exercises->save($user['id'], $request->json(...), $exerciseId)));
    }

    public function delete(Request $request, string $id): void
    {
        $user = $this->user($request);
        $exerciseId = $this->parseId($id, 'Exercise not found.');
        Response::json(ExerciseView::deletion($this->exercises->delete($user['id'], $exerciseId)));
    }
}
