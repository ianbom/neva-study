<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\DashboardRequest;
use App\Services\DashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController
{
    public function __invoke(DashboardRequest $request): Response
    {
        return Inertia::render('dashboard', ['admin' => (new DashboardService($request->validated()))->read()]);
    }
}
