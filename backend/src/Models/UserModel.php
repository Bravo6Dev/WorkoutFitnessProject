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

    public function updateName(int $userId, string $name): array|false
    {
        return $this->query('
            UPDATE users SET name = ?, updated_at = now() WHERE id = ?
            RETURNING id, name, phone
        ', [$name, $userId])->fetch();
    }

    public function passwordHash(int $userId): string|false
    {
        return $this->query('SELECT password_hash FROM users WHERE id = ?', [$userId])->fetchColumn();
    }

    public function updatePassword(int $userId, string $currentHash, string $newHash): bool
    {
        return $this->query('
            UPDATE users SET password_hash = ?, updated_at = now()
            WHERE id = ? AND password_hash = ?
        ', [$newHash, $userId, $currentHash])->rowCount() !== 0;
    }
}
