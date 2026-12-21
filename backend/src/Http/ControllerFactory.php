<?php

declare(strict_types=1);

namespace App\Http;

use App\Auth\TokenAuth;
use App\Controllers\AccountController;
use App\Controllers\ExerciseController;
use App\Controllers\MuscleGroupController;
use App\Controllers\RoutineController;
use App\Controllers\SessionController;
use App\Controllers\StatsController;
use App\Models\ExerciseModel;
use App\Models\MuscleGroupModel;
use App\Models\RoutineModel;
use App\Models\SessionModel;
use App\Models\StatsModel;
use App\Models\TokenModel;
use App\Models\UserModel;
use App\Services\AccountService;
use App\Services\ExerciseService;
use App\Services\RoutineService;
use App\Services\SessionService;
use App\Services\StatsService;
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
            RoutineController::class => static fn (PDO $db, TokenAuth $auth) =>
                new RoutineController(new RoutineService($db, new RoutineModel($db), new ExerciseModel($db)), $auth),
            SessionController::class => static fn (PDO $db, TokenAuth $auth) =>
                new SessionController(new SessionService($db, new SessionModel($db), new ExerciseModel($db)), $auth),
            StatsController::class => static fn (PDO $db, TokenAuth $auth) =>
                new StatsController(new StatsService(new StatsModel($db)), $auth),
            default => throw new LogicException('Unknown controller: ' . $class),
        };

        $db = database();
        return $build($db, new TokenAuth(new TokenModel($db)));
    }
}
