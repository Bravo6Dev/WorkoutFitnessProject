<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Auth\TokenAuth;
use App\Http\Request;
use App\Http\Response;
use App\Models\MuscleGroupModel;
use App\Views\MuscleGroupView;

final class MuscleGroupController extends Controller
{
    public function __construct(
        private readonly MuscleGroupModel $muscleGroups,
        TokenAuth $auth,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $request): void
    {
        $this->user($request);
        Response::json(MuscleGroupView::list($this->muscleGroups->list()));
    }
}
