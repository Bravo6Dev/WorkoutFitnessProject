<?php

declare(strict_types=1);

use App\Account\AccountController;
use App\Account\AccountService;
use App\Auth\TokenAuth;
use App\Exercise\MuscleGroupController;
use App\Http\Request;
use App\Http\Router;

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

$router->dispatch(Request::fromGlobals());
