<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Services\StatsService;
use App\Views\StatsView;

final class StatsController extends Controller
{
    public function __construct(
        private readonly StatsService $stats,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function stats(Request $request): void
    {
        $user = $this->user($request);
        $results = $this->stats->stats($user['id'], $request->query('from'), $request->query('to'));
        Response::json(StatsView::stats($results));
    }

    public function records(Request $request): void
    {
        $user = $this->user($request);
        Response::json(StatsView::records($this->stats->records($user['id'])));
    }
}
