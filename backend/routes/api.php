<?php

declare(strict_types=1);

use App\Controllers\AccountController;
use App\Controllers\ExerciseController;
use App\Controllers\MuscleGroupController;

return [
    ['POST', '/api/auth/register', AccountController::class, 'register'],
    ['POST', '/api/auth/login', AccountController::class, 'login'],
    ['POST', '/api/auth/logout', AccountController::class, 'logout'],
    ['GET', '/api/account', AccountController::class, 'show'],
    ['GET', '/api/muscle-groups', MuscleGroupController::class, 'index'],
    ['GET', '/api/exercises', ExerciseController::class, 'index'],
    ['POST', '/api/exercises', ExerciseController::class, 'create'],
    ['GET', '/api/exercises/{id}', ExerciseController::class, 'show'],
    ['PUT', '/api/exercises/{id}', ExerciseController::class, 'update'],
    ['DELETE', '/api/exercises/{id}', ExerciseController::class, 'delete'],
];
