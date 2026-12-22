<?php

declare(strict_types=1);

namespace App\Http;

use App\Auth\TokenAuth;
use App\Controllers\AccountController;
use App\Controllers\ExerciseController;
use App\Controllers\MuscleGroupController;
use App\Models\ExerciseModel;
use App\Models\MuscleGroupModel;
use App\Models\TokenModel;
use App\Models\UserModel;
use App\Services\AccountService;
use App\Services\ExerciseService;
use LogicException;
use PDO;

final class ControllerFactory
{
    public function make(string $class): object
    {
        $build = match ($class) {
            AccountController::class => static fn (PDO $db, TokenAuth $auth) =>
                new AccountController(new AccountService($db, new UserModel($db), new TokenModel($db)), $auth),
            MuscleGroupController::class => static fn (PDO $db, TokenAuth $auth) =>
                new MuscleGroupController(new MuscleGroupModel($db), $auth),
            ExerciseController::class => static fn (PDO $db, TokenAuth $auth) =>
                new ExerciseController(new ExerciseService($db, new ExerciseModel($db), new MuscleGroupModel($db)), $auth),
            default => throw new LogicException('Unknown controller: ' . $class),
        };

        $db = database();
        return $build($db, new TokenAuth(new TokenModel($db)));
    }
}
