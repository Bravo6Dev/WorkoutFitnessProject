<?php

declare(strict_types=1);

use App\Account\AccountController;
use App\Account\AccountService;
use App\Auth\TokenAuth;
use App\Exercise\ExerciseController;
use App\Exercise\ExerciseService;
use App\Exercise\MuscleGroupController;
use App\Http\Request;
use App\Http\Router;
use App\Routine\RoutineController;
use App\Routine\RoutineService;
use App\Session\SessionController;
use App\Session\SessionService;
use App\Stats\StatsController;
use App\Stats\StatsService;

require dirname(__DIR__) . '/src/bootstrap.php';

$router = new Router();
$accountRoutes = [
    ['POST', '/api/auth/register', 'register'],
    ['POST', '/api/auth/login', 'login'],
    ['POST', '/api/auth/logout', 'logout'],
    ['GET', '/api/account', 'show'],
    ['PATCH', '/api/account', 'update'],
    ['PUT', '/api/account/password', 'password'],
];

foreach ($accountRoutes as [$method, $path, $action]) {
    $router->add($method, $path, static function (Request $request) use ($action): void {
        $db = database();
        $auth = new TokenAuth($db);
        $controller = new AccountController(new AccountService($db, $auth), $auth);
        $controller->$action($request);
    });
}

$router->add('GET', '/api/muscle-groups', static function (Request $request): void {
    $db = database();
    (new MuscleGroupController($db, new TokenAuth($db)))->index($request);
});

$exerciseRoutes = [
    ['GET', '/api/exercises', 'index'],
    ['POST', '/api/exercises', 'create'],
    ['GET', '/api/exercises/{id}', 'show'],
    ['PUT', '/api/exercises/{id}', 'update'],
    ['DELETE', '/api/exercises/{id}', 'delete'],
];

foreach ($exerciseRoutes as [$method, $path, $action]) {
    $router->add($method, $path, static function (Request $request, array $params) use ($action): void {
        $db = database();
        $controller = new ExerciseController(new ExerciseService($db), new TokenAuth($db));
        $controller->$action($request, ...array_values($params));
    });
}

$routineRoutes = [
    ['GET', '/api/routines', 'index'],
    ['POST', '/api/routines', 'create'],
    ['GET', '/api/routines/{id}', 'show'],
    ['PUT', '/api/routines/{id}', 'update'],
    ['DELETE', '/api/routines/{id}', 'delete'],
];

foreach ($routineRoutes as [$method, $path, $action]) {
    $router->add($method, $path, static function (Request $request, array $params) use ($action): void {
        $db = database();
        $controller = new RoutineController(new RoutineService($db), new TokenAuth($db));
        $controller->$action($request, ...array_values($params));
    });
}

$sessionRoutes = [
    ['GET', '/api/sessions', 'index'],
    ['POST', '/api/sessions', 'create'],
    ['GET', '/api/sessions/{id}', 'show'],
    ['PUT', '/api/sessions/{id}', 'update'],
    ['DELETE', '/api/sessions/{id}', 'delete'],
];

foreach ($sessionRoutes as [$method, $path, $action]) {
    $router->add($method, $path, static function (Request $request, array $params) use ($action): void {
        $db = database();
        $controller = new SessionController(new SessionService($db), new TokenAuth($db));
        $controller->$action($request, ...array_values($params));
    });
}

foreach (['/api/stats' => 'stats', '/api/records' => 'records'] as $path => $action) {
    $router->add('GET', $path, static function (Request $request) use ($action): void {
        $db = database();
        (new StatsController(new StatsService($db), new TokenAuth($db)))->$action($request);
    });
}

$router->dispatch(Request::fromGlobals());
