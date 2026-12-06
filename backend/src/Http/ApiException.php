<?php

declare(strict_types=1);

namespace App\Http;

use RuntimeException;

final class ApiException extends RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
        public readonly array $fields = [],
        public readonly array $details = [],
    ) {
        parent::__construct($message);
    }

    public static function validation(array $fields): self
    {
        return new self(422, 'validation_error', 'Please check the highlighted fields.', $fields);
    }

    public static function unauthorized(string $message = 'Please log in to continue.'): self
    {
        return new self(401, 'unauthorized', $message);
    }
}
