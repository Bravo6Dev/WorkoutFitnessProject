<?php

declare(strict_types=1);

namespace App\Http;

final class Response
{
    public static function json(array $body, int $status = 200): void
    {
        $json = json_encode($body, JSON_THROW_ON_ERROR);
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $json;
    }

    public static function noContent(): void
    {
        http_response_code(204);
        header('Cache-Control: no-store');
    }

    public static function error(ApiException $error): void
    {
        if ($error->status === 401) {
            header('WWW-Authenticate: Bearer');
        }
        self::json([
            'error' => [
                'code' => $error->errorCode,
                'message' => $error->getMessage(),
                'fields' => (object) $error->fields,
                ...($error->details === [] ? [] : ['details' => $error->details]),
            ],
        ], $error->status);
    }
}
