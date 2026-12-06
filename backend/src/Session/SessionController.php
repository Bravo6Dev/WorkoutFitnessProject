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

    public function show(Request $request, string $id): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        if (!preg_match('/^[1-9][0-9]*$/D', $id) || (float) $id > 2147483647) {
            throw new ApiException(404, 'not_found', 'Session not found.');
        }

        Response::json($this->sessions->show($owner, (int) $id));
    }
}
