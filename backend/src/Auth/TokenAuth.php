<?php

declare(strict_types=1);

namespace App\Auth;

use App\Http\ApiException;
use App\Http\Request;
use PDO;

final class TokenAuth
{
    public function __construct(private readonly PDO $db)
    {
    }

    public function issue(int $userId): string
    {
        $token = bin2hex(random_bytes(32));
        $statement = $this->db->prepare('INSERT INTO auth_tokens (user_id, token_hash) VALUES (?, ?)');
        $statement->execute([$userId, hash('sha256', $token)]);

        return $token;
    }

    public function requireUser(Request $request): array
    {
        $statement = $this->db->prepare('
            UPDATE auth_tokens AS token
            SET last_used_at = now()
            FROM users
            WHERE token.user_id = users.id AND token.token_hash = ?
            RETURNING users.id, users.name, users.phone
        ');
        $statement->execute([$this->tokenHash($request)]);
        $user = $statement->fetch();

        if ($user === false) {
            throw ApiException::unauthorized();
        }

        return $user;
    }

    public function revoke(Request $request): void
    {
        $statement = $this->db->prepare('DELETE FROM auth_tokens WHERE token_hash = ?');
        $statement->execute([$this->tokenHash($request)]);

        if ($statement->rowCount() === 0) {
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
