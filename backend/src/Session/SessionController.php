<?php

declare(strict_types=1);

namespace App\Session;

use App\Auth\TokenAuth;
use App\Http\ApiException;
use App\Http\Request;
use App\Http\Response;

final class SessionController
{
    public function __construct(private readonly SessionService $sessions, private readonly TokenAuth $auth)
    {
    }

    public function create(Request $request): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->sessions->create($owner, $request->json(associative: false)), 201);
    }

    public function index(Request $request): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->sessions->index($owner));
    }

    public function show(Request $request, string $id): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->sessions->show($owner, $this->sessionId($id)));
    }

    public function update(Request $request, string $id): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->sessions->update($owner, $this->sessionId($id), $request->json(associative: false)));
    }

    public function delete(Request $request, string $id): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        $this->sessions->delete($owner, $this->sessionId($id));
        Response::noContent();
    }

    private function sessionId(string $id): int
    {
        if (!preg_match('/^[1-9][0-9]*$/D', $id) || (float) $id > 2147483647) {
            throw new ApiException(404, 'not_found', 'Session not found.');
        }

        return (int) $id;
    }
}
