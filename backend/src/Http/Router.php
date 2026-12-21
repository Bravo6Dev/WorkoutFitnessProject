<?php

declare(strict_types=1);

namespace App\Http;

final class Router
{
    private array $routes = [];

    public function __construct(array $routes, private readonly ControllerFactory $factory)
    {
        foreach ($routes as [$method, $path, $class, $action]) {
            $this->add($method, $path, $class, $action);
        }
    }

    private function add(string $method, string $path, string $class, string $action): void
    {
        $segments = explode('/', trim($path, '/'));
        $pattern = array_map(static function (string $segment): string {
            if (preg_match('/^\{([a-zA-Z][a-zA-Z0-9_]*)\}$/D', $segment, $matches)) {
                return '(?P<' . $matches[1] . '>[^/]+)';
            }

            return preg_quote($segment, '~');
        }, $segments);

        $this->routes[$method][] = ['~^/' . implode('/', $pattern) . '/?$~D', $class, $action];
    }

    public function dispatch(Request $request): void
    {
        foreach ($this->routes[$request->method] ?? [] as [$pattern, $class, $action]) {
            if (preg_match($pattern, $request->path, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
                $controller = $this->factory->make($class);
                $controller->$action($request, ...array_values($params));
                return;
            }
        }

        throw new ApiException(404, 'not_found', 'The requested resource was not found.');
    }
}
