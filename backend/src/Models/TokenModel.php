<?php

declare(strict_types=1);

namespace App\Models;

final class TokenModel extends Model
{
    public function insert(int $userId, string $tokenHash): void
    {
        $this->query('INSERT INTO auth_tokens (user_id, token_hash) VALUES (?, ?)', [$userId, $tokenHash]);
    }

    public function touchAndFindUser(string $tokenHash): array|false
    {
        return $this->query('
            UPDATE auth_tokens AS token
            SET last_used_at = now()
            FROM users
            WHERE token.user_id = users.id AND token.token_hash = ?
            RETURNING users.id, users.name, users.phone
        ', [$tokenHash])->fetch();
    }

    public function delete(string $tokenHash): int
    {
        return $this->query('DELETE FROM auth_tokens WHERE token_hash = ?', [$tokenHash])->rowCount();
    }
}
