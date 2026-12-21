<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\ApiException;
use App\Http\Request;

abstract class Controller
{
    public function __construct(protected readonly TokenAuth $auth)
    {
    }

    protected function user(Request $request): array
    {
        return $this->auth->requireUser($request);
    }

    protected function parseId(string $id, string $notFoundMessage): int
    {
        if (!preg_match('/^[1-9][0-9]*$/D', $id) || $id > 2147483647) {
            throw new ApiException(404, 'not_found', $notFoundMessage);
        }

        return (int) $id;
    }
}
