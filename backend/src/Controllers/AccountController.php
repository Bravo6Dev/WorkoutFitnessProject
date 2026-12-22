<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Services\AccountService;
use App\Views\AccountView;

final class AccountController extends Controller
{
    public function __construct(
        private readonly AccountService $accounts,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function register(Request $request): void
    {
        [$token, $user] = $this->accounts->register($request->json());
        Response::json(AccountView::token($token, $user), 201);
    }

    public function login(Request $request): void
    {
        [$token, $user] = $this->accounts->login($request->json());
        Response::json(AccountView::token($token, $user));
    }

    public function logout(Request $request): void
    {
        $this->auth->revoke($request);
        Response::noContent();
    }

    public function show(Request $request): void
    {
        Response::json(AccountView::user($this->user($request)));
    }

}
