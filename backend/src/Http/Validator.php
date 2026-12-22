<?php

declare(strict_types=1);

namespace App\Http;

final class Validator
{
    private array $errors = [];

    public function string(
        mixed $value,
        string $field,
        int $min,
        int $max,
        bool $trim = true,
        bool $optional = false,
    ): ?string
    {
        if (is_string($value) && $trim) {
            $value = preg_replace('/^[\p{Z}\x{0009}-\x{000D}\x{0085}\x{FEFF}]+|[\p{Z}\x{0009}-\x{000D}\x{0085}\x{FEFF}]+\z/u', '', $value);
        }

        if ($optional && ($value === null || $value === '')) {
            return null;
        }

        if (!$this->required($value, $field)) {
            return null;
        }

        if (!is_string($value) || ($trim && str_contains($value, "\0"))) {
            $this->errors[$field] = 'Enter valid text.';
            return null;
        }

        $length = mb_strlen($value, 'UTF-8');
        if ($length < $min || $length > $max) {
            $this->errors[$field] = "Enter $min to $max characters.";
            return null;
        }

        return $value;
    }

    public function required(mixed $value, string $field): bool
    {
        if ($value === null || $value === '') {
            $this->errors[$field] = 'This field is required.';
            return false;
        }

        return true;
    }

    public function reject(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }

    public function throwIfInvalid(): void
    {
        if ($this->errors !== []) {
            throw ApiException::validation($this->errors);
        }
    }
}
