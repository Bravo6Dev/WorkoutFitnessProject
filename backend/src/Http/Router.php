<?php

declare(strict_types=1);

namespace App\Http;

final class Router
{
    private array $routes = [];

    public function add(string $method, string $path, callable $handler): void
    {
        $segments = explode('/', trim($path, '/'));
        $pattern = array_map(static function (string $segment): string {
            if (preg_match('/^\{([a-zA-Z][a-zA-Z0-9_]*)\}$/D', $segment, $matches)) {
                return '(?P<' . $matches[1] . '>[^/]+)';
            }

            return preg_quote($segment, '~');
        }, $segments);

        $this->routes[$method][] = ['~^/' . implode('/', $pattern) . '/?$~D', $handler];
    }

    public function dispatch(Request $request): void
    {
        foreach ($this->routes[$request->method] ?? [] as [$pattern, $handler]) {
            if (preg_match($pattern, $request->path, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
                $handler($request, $params);
                return;
            }
        }

        throw new ApiException(404, 'not_found', 'The requested resource was not found.');
    }
}
