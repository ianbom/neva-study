<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\CatalogRequest;
use App\Services\CatalogService;
use Illuminate\Http\RedirectResponse;

class CatalogController
{
    public function save(CatalogRequest $request, CatalogService $catalog, string $kind, ?int $id = null): RedirectResponse
    {
        $catalog->save($kind, $id, $request->validated());

        return in_array($kind, ['paket-belajar', 'produk-digital'], true) ? to_route('admin.pages.index', ['page' => $kind]) : back();
    }
}
