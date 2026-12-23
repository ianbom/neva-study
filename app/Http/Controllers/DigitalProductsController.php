<?php

namespace App\Http\Controllers;

use App\Services\DigitalProductCatalog;
use Inertia\Inertia;
use Inertia\Response;

class DigitalProductsController
{
    public function __invoke(DigitalProductCatalog $catalog): Response
    {
        return Inertia::render('digital-products', ['products' => $catalog->available()]);
    }
}
