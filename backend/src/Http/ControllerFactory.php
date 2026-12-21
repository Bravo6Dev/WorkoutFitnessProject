<?php

declare(strict_types=1);

namespace App\Http;

use App\Account\AccountController;
use App\Account\AccountService;
use App\Auth\TokenAuth;
use App\Controllers\ExerciseController;
use App\Controllers\MuscleGroupController;
use App\Controllers\RoutineController;
use App\Models\ExerciseModel;
use App\Models\MuscleGroupModel;
use App\Models\RoutineModel;
use App\Models\TokenModel;
use App\Services\ExerciseService;
use App\Services\RoutineService;
use App\Session\SessionController;
use App\Session\SessionService;
use App\Stats\StatsController;
use App\Stats\StatsService;
use LogicException;
use PDO;

final class ControllerFactory
{
    public function make(string $class): object
    {
        $build = match ($class) {
            AccountController::class => static fn (PDO $db, TokenAuth $auth) =>
                new AccountController(new AccountService($db, $auth), $auth),
            MuscleGroupController::class => static fn (PDO $db, TokenAuth $auth) =>
                new MuscleGroupController(new MuscleGroupModel($db), $auth),
            ExerciseController::class => static fn (PDO $db, TokenAuth $auth) =>
                new ExerciseController(new ExerciseService($db, new ExerciseModel($db), new MuscleGroupModel($db)), $auth),
            RoutineController::class => static fn (PDO $db, TokenAuth $auth) =>
                new RoutineController(new RoutineService($db, new RoutineModel($db), new ExerciseModel($db)), $auth),
            SessionController::class => static fn (PDO $db, TokenAuth $auth) =>
                new SessionController(new SessionService($db), $auth),
            StatsController::class => static fn (PDO $db, TokenAuth $auth) =>
                new StatsController(new StatsService($db), $auth),
            default => throw new LogicException('Unknown controller: ' . $class),
        };

        $db = database();
        return $build($db, new TokenAuth(new TokenModel($db)));
    }
}
