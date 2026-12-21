<?php

declare(strict_types=1);

use App\Http\ControllerFactory;
use App\Http\Request;
use App\Http\Router;

require dirname(__DIR__) . '/src/bootstrap.php';

$router = new Router(require dirname(__DIR__) . '/routes/api.php', new ControllerFactory());
$router->dispatch(Request::fromGlobals());
