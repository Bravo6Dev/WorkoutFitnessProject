<?php

declare(strict_types=1);

namespace App\Stats;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;

final class StatsController
{
    public function __construct(private readonly StatsService $results, private readonly TokenAuth $auth)
    {
    }

    public function stats(Request $request): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->results->stats($owner, $request->query('from'), $request->query('to')));
    }

    public function records(Request $request): void
    {
        $owner = $this->auth->requireUser($request)['id'];
        Response::json($this->results->records($owner));
    }
}
