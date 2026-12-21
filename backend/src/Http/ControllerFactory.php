<?php

declare(strict_types=1);

namespace App\Http;

use App\Account\AccountController;
use App\Account\AccountService;
use App\Auth\TokenAuth;
use App\Controllers\MuscleGroupController;
use App\Exercise\ExerciseController;
use App\Exercise\ExerciseService;
use App\Models\MuscleGroupModel;
use App\Models\TokenModel;
use App\Routine\RoutineController;
use App\Routine\RoutineService;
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
                new ExerciseController(new ExerciseService($db), $auth),
            RoutineController::class => static fn (PDO $db, TokenAuth $auth) =>
                new RoutineController(new RoutineService($db), $auth),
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
