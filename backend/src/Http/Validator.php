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

    public function integer(mixed $value, string $field, int $min, int $max): ?int
    {
        if (!is_int($value) || $value < $min || $value > $max) {
            $this->errors[$field] = "Enter a whole number from $min to $max.";
            return null;
        }

        return $value;
    }

    public function decimal(mixed $value, string $field, float $min, float $max): ?float
    {
        if ((!is_float($value) && !is_int($value))
            || !is_finite((float) $value)
            || $value < $min || $value > $max
            || (float) $value !== round($value, 2)
        ) {
            $this->errors[$field] = "Enter a number from $min to $max with up to two decimal places.";
            return null;
        }

        return (float) $value;
    }

    public function date(mixed $value, string $field, ?string $today = null): ?string
    {
        if (!is_string($value) || !preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D', $value, $parts)
            || !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])
            || ($today !== null && $value > $today)
        ) {
            $this->errors[$field] = $today === null
                ? 'Enter a valid date in YYYY-MM-DD format.'
                : 'Enter a valid date that is today or earlier.';
            return null;
        }

        return $value;
    }

    public function reject(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }

    public function throwIfInvalid(?string $message = null): void
    {
        if ($this->errors !== []) {
            throw $message === null
                ? ApiException::validation($this->errors)
                : new ApiException(422, 'validation_error', $message, $this->errors);
        }
    }
}
