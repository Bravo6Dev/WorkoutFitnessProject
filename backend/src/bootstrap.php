<?php

declare(strict_types=1);

use App\Http\ApiException;
use App\Http\Response;

spl_autoload_register(static function (string $class): void {
    $prefix = 'App\\';
    if (str_starts_with($class, $prefix)) {
        require __DIR__ . '/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    }
});

ini_set('display_errors', '0');
ini_set('log_errors', '1');
date_default_timezone_set(getenv('APP_TIMEZONE') ?: 'Asia/Damascus');

set_exception_handler(static function (Throwable $error): void {
    if (PHP_SAPI === 'cli') {
        fwrite(STDERR, $error . PHP_EOL);
        exit(1);
    }

    if ($error instanceof ApiException) {
        Response::error($error);
        return;
    }

    error_log((string) $error);
    if ($error instanceof PDOException) {
        Response::error(new ApiException(
            503,
            'server_error',
            'The service is temporarily unavailable. Please try again.'
        ));
        return;
    }

    Response::error(new ApiException(500, 'server_error', 'Something went wrong. Please try again.'));
});

function database(): PDO
{
    $setting = static function (string $key, string $default): string {
        $configured = getenv($key);
        return $configured === false ? $default : $configured;
    };

    $host = $setting('DB_HOST', 'db');
    $port = $setting('DB_PORT', '5432');
    $name = $setting('DB_NAME', 'workout');

    return new PDO(
        "pgsql:host=$host;port=$port;dbname=$name;connect_timeout=3",
        $setting('DB_USER', 'workout'),
        $setting('DB_PASSWORD', 'workout'),
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
}
