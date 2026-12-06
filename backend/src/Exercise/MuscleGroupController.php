<?php

declare(strict_types=1);

namespace App\Exercise;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use PDO;

final class MuscleGroupController
{
    public function __construct(
        private readonly PDO $db,
        private readonly TokenAuth $auth,
    ) {
    }

    public function index(Request $request): void
    {
        $this->auth->requireUser($request);
        Response::json($this->db->query('SELECT id, name FROM muscle_groups ORDER BY id')->fetchAll());
    }
}
