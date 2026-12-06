<?php

declare(strict_types=1);

namespace App\Account;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;

final class AccountController
{
    public function __construct(
        private readonly AccountService $accounts,
        private readonly TokenAuth $auth,
    ) {
    }

    public function register(Request $request): void
    {
        Response::json($this->accounts->register($request->json()), 201);
    }

    public function login(Request $request): void
    {
        Response::json($this->accounts->login($request->json()));
    }

    public function logout(Request $request): void
    {
        $this->auth->revoke($request);
        Response::noContent();
    }

    public function show(Request $request): void
    {
        Response::json($this->auth->requireUser($request));
    }

    public function update(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        Response::json($this->accounts->updateName($user['id'], $request->json()));
    }

    public function password(Request $request): void
    {
        $user = $this->auth->requireUser($request);
        $this->accounts->changePassword($user['id'], $request->json());
        Response::noContent();
    }
}
