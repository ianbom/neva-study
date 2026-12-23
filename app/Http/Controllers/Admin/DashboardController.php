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
        $page = (string) $request->route('page');
        $action = $request->route('action');
        $id = $request->validated('id');

        return Inertia::render('dashboard', [
            'admin' => (new DashboardService([...$request->validated(), 'page' => $page, 'action' => $action]))->read(),
            'adminPage' => ['page' => $page, 'action' => $action, 'id' => $id === null ? null : (string) $id],
        ]);
    }
}
