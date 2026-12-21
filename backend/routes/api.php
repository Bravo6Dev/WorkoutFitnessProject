<?php

declare(strict_types=1);

use App\Controllers\AccountController;
use App\Controllers\ExerciseController;
use App\Controllers\MuscleGroupController;
use App\Controllers\RoutineController;
use App\Controllers\SessionController;
use App\Controllers\StatsController;

return [
    ['POST', '/api/auth/register', AccountController::class, 'register'],
    ['POST', '/api/auth/login', AccountController::class, 'login'],
    ['POST', '/api/auth/logout', AccountController::class, 'logout'],
    ['GET', '/api/account', AccountController::class, 'show'],
    ['PATCH', '/api/account', AccountController::class, 'update'],
    ['PUT', '/api/account/password', AccountController::class, 'password'],
    ['GET', '/api/muscle-groups', MuscleGroupController::class, 'index'],
    ['GET', '/api/exercises', ExerciseController::class, 'index'],
    ['POST', '/api/exercises', ExerciseController::class, 'create'],
    ['GET', '/api/exercises/{id}', ExerciseController::class, 'show'],
    ['PUT', '/api/exercises/{id}', ExerciseController::class, 'update'],
    ['DELETE', '/api/exercises/{id}', ExerciseController::class, 'delete'],
    ['GET', '/api/routines', RoutineController::class, 'index'],
    ['POST', '/api/routines', RoutineController::class, 'create'],
    ['GET', '/api/routines/{id}', RoutineController::class, 'show'],
    ['PUT', '/api/routines/{id}', RoutineController::class, 'update'],
    ['DELETE', '/api/routines/{id}', RoutineController::class, 'delete'],
    ['GET', '/api/sessions', SessionController::class, 'index'],
    ['POST', '/api/sessions', SessionController::class, 'create'],
    ['GET', '/api/sessions/{id}', SessionController::class, 'show'],
    ['PUT', '/api/sessions/{id}', SessionController::class, 'update'],
    ['DELETE', '/api/sessions/{id}', SessionController::class, 'delete'],
    ['GET', '/api/stats', StatsController::class, 'stats'],
    ['GET', '/api/records', StatsController::class, 'records'],
];
