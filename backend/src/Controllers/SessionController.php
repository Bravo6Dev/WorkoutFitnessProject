<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Services\SessionService;
use App\Views\SessionView;

final class SessionController extends Controller
{
    public function __construct(
        private readonly SessionService $sessions,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $request): void
    {
        $user = $this->user($request);
        Response::json(SessionView::list($this->sessions->list($user['id'])));
    }

    public function show(Request $request, string $id): void
    {
        $user = $this->user($request);
        $sessionId = $this->parseId($id, 'Session not found.');
        Response::json(SessionView::detail($sessionId, $this->sessions->show($user['id'], $sessionId)));
    }

    public function create(Request $request): void
    {
        $user = $this->user($request);
        $rows = $this->sessions->save($user['id'], $request->json(associative: false));
        Response::json(SessionView::detail((int) $rows[0]['id'], $rows), 201);
    }

    public function update(Request $request, string $id): void
    {
        $user = $this->user($request);
        $sessionId = $this->parseId($id, 'Session not found.');
        // Read JSON before checking ownership to preserve the 400 for malformed bodies.
        $rows = $this->sessions->save($user['id'], $request->json(associative: false), $sessionId);
        Response::json(SessionView::detail($sessionId, $rows));
    }

    public function delete(Request $request, string $id): void
    {
        $user = $this->user($request);
        $this->sessions->delete($user['id'], $this->parseId($id, 'Session not found.'));
        Response::noContent();
    }
}
