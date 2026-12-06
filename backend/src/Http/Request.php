<?php

declare(strict_types=1);

namespace App\Http;

use JsonException;

final class Request
{
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly string $authorization,
        private readonly array $query = [],
    ) {
    }

    public static function fromGlobals(): self
    {
        return new self(
            $_SERVER['REQUEST_METHOD'],
            explode('?', $_SERVER['REQUEST_URI'], 2)[0],
            $_SERVER['HTTP_AUTHORIZATION'] ?? '',
            $_GET,
        );
    }

    public function query(string $key): mixed
    {
        return $this->query[$key] ?? null;
    }

    public function json(bool $associative = true): array
    {
        $body = file_get_contents('php://input');
        if ($body === false) {
            throw new \RuntimeException('Unable to read the request body.');
        }

        try {
            $decoded = json_decode($body, $associative, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new ApiException(400, 'validation_error', 'The request body must contain valid JSON.');
        }

        if (!str_starts_with(ltrim($body), '{')) {
            throw new ApiException(400, 'validation_error', 'The request body must be a JSON object.');
        }

        return (array) $decoded;
    }
}
