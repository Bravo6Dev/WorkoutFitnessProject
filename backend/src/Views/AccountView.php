<?php

declare(strict_types=1);

namespace App\Views;

final class AccountView
{
    public static function user(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'phone' => $row['phone'],
        ];
    }

    public static function token(string $token, array $row): array
    {
        return ['token' => $token, 'user' => self::user($row)];
    }
}
