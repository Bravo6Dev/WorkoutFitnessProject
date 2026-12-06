<?php

declare(strict_types=1);

namespace App\Account;

use App\Auth\TokenAuth;
use App\Http\ApiException;
use App\Http\Validator;
use PDO;
use Throwable;

final class AccountService
{
    public function __construct(
        private readonly PDO $db,
        private readonly TokenAuth $auth,
    ) {
    }

    public function register(array $input): array
    {
        $validator = new Validator();
        $name = $validator->string($input['name'] ?? null, 'name', 2, 100);
        $phone = $input['phone'] ?? null;
        if (!self::validPhone($phone)) {
            $validator->reject('phone', 'Enter 10 digits starting with 09.');
        }
        $password = self::confirmedPassword($validator, $input, 'password', 'passwordConfirmation');
        $validator->throwIfInvalid();

        $hash = self::passwordHash($password);
        $this->db->beginTransaction();
        try {
            $statement = $this->db->prepare('
                INSERT INTO users (name, phone, password_hash)
                VALUES (?, ?, ?)
                ON CONFLICT (phone) DO NOTHING
                RETURNING id, name, phone
            ');
            $statement->execute([$name, $phone, $hash]);
            $user = $statement->fetch();

            if ($user === false) {
                $message = 'This phone number is already registered.';
                throw new ApiException(409, 'conflict', $message, ['phone' => $message]);
            }

            $token = $this->auth->issue($user['id']);
            $this->db->commit();
            return ['token' => $token, 'user' => $user];
        } catch (Throwable $error) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $error;
        }
    }

    public function login(array $input): array
    {
        $phone = $input['phone'] ?? null;
        $password = $input['password'] ?? null;
        $invalid = ApiException::unauthorized('Phone number or password is incorrect.');
        if (!self::validPhone($phone) || !is_string($password)
            || strlen($password) > 256 || mb_strlen($password, 'UTF-8') < 8
            || mb_strlen($password, 'UTF-8') > 64
        ) {
            throw $invalid;
        }

        $statement = $this->db->prepare('SELECT id, name, phone, password_hash FROM users WHERE phone = ?');
        $statement->execute([$phone]);
        $user = $statement->fetch();
        // Verify a dummy bcrypt hash for missing accounts to avoid a fast lookup path.
        $hash = $user['password_hash'] ?? '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
        if (!self::verifyPassword($password, $hash) || $user === false) {
            throw $invalid;
        }

        unset($user['password_hash']);
        return ['token' => $this->auth->issue($user['id']), 'user' => $user];
    }

    public function updateName(int $userId, array $input): array
    {
        $validator = new Validator();
        $name = $validator->string($input['name'] ?? null, 'name', 2, 100);
        $validator->throwIfInvalid();

        $statement = $this->db->prepare('
            UPDATE users SET name = ?, updated_at = now() WHERE id = ?
            RETURNING id, name, phone
        ');
        $statement->execute([$name, $userId]);

        $user = $statement->fetch();
        if ($user === false) {
            throw ApiException::unauthorized();
        }

        return $user;
    }

    public function changePassword(int $userId, array $input): void
    {
        $validator = new Validator();
        $current = $validator->string($input['currentPassword'] ?? null, 'currentPassword', 8, 64, false);
        $new = self::confirmedPassword($validator, $input, 'newPassword', 'newPasswordConfirmation');
        $validator->throwIfInvalid();

        $statement = $this->db->prepare('SELECT password_hash FROM users WHERE id = ?');
        $statement->execute([$userId]);
        $hash = $statement->fetchColumn();

        if ($hash === false || !self::verifyPassword($current, $hash)) {
            throw ApiException::validation(['currentPassword' => 'The current password is incorrect.']);
        }
        if ($current === $new) {
            throw ApiException::validation(['newPassword' => 'Choose a different password.']);
        }

        $update = $this->db->prepare('
            UPDATE users SET password_hash = ?, updated_at = now()
            WHERE id = ? AND password_hash = ?
        ');
        $update->execute([self::passwordHash($new), $userId, $hash]);
        if ($update->rowCount() === 0) {
            throw ApiException::validation(['currentPassword' => 'The current password is incorrect.']);
        }
    }

    private static function validPhone(mixed $phone): bool
    {
        return is_string($phone) && preg_match('/^09[0-9]{8}$/D', $phone) === 1;
    }

    private static function confirmedPassword(
        Validator $validator,
        array $input,
        string $field,
        string $confirmationField,
    ): ?string {
        $password = $validator->string($input[$field] ?? null, $field, 8, 64, false);
        $confirmation = $input[$confirmationField] ?? null;
        if ($validator->required($confirmation, $confirmationField) && $confirmation !== ($input[$field] ?? null)) {
            $validator->reject($confirmationField, 'Passwords must match.');
        }

        return $password;
    }

    private static function passwordHash(string $password): string
    {
        return password_hash(self::passwordBytes($password), PASSWORD_DEFAULT);
    }

    private static function verifyPassword(string $password, string $hash): bool
    {
        return password_verify(self::passwordBytes($password), $hash);
    }

    private static function passwordBytes(string $password): string
    {
        // Bcrypt can only use 72 bytes. Encode the full UTF-8 password as 64 safe ASCII bytes.
        return base64_encode(hash('sha384', "workout-password\0" . $password, true));
    }
}
