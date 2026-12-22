<?php

declare(strict_types=1);

namespace App\Models;

final class UserModel extends Model
{
    public function insert(string $name, string $phone, string $hash): array|false
    {
        return $this->query('
            INSERT INTO users (name, phone, password_hash)
            VALUES (?, ?, ?)
            ON CONFLICT (phone) DO NOTHING
            RETURNING id, name, phone
        ', [$name, $phone, $hash])->fetch();
    }

    public function findByPhone(string $phone): array|false
    {
        return $this->query(
            'SELECT id, name, phone, password_hash FROM users WHERE phone = ?',
            [$phone],
        )->fetch();
    }

}
