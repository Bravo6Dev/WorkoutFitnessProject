<?php

declare(strict_types=1);

namespace App\Auth;

use App\Http\ApiException;
use App\Http\Request;
use App\Models\TokenModel;

final class TokenAuth
{
    public function __construct(private readonly TokenModel $tokens)
    {
    }

    public function issue(int $userId): string
    {
        $token = bin2hex(random_bytes(32));
        $this->tokens->insert($userId, hash('sha256', $token));

        return $token;
    }

    public function requireUser(Request $request): array
    {
        $user = $this->tokens->touchAndFindUser($this->tokenHash($request));

        if ($user === false) {
            throw ApiException::unauthorized();
        }

        return $user;
    }

    public function revoke(Request $request): void
    {
        if ($this->tokens->delete($this->tokenHash($request)) === 0) {
            throw ApiException::unauthorized();
        }
    }

    private function tokenHash(Request $request): string
    {
        if (!preg_match('/^Bearer[ \t]+([a-f0-9]{64})$/Di', $request->authorization, $matches)) {
            throw ApiException::unauthorized();
        }

        return hash('sha256', $matches[1]);
    }
}
