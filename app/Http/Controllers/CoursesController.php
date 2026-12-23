<?php

namespace App\Http\Controllers;

use App\Services\CourseCatalog;
use Inertia\Inertia;
use Inertia\Response;

class CoursesController
{
    public function __invoke(CourseCatalog $catalog): Response
    {
        return Inertia::render('courses', ['courses' => $catalog->available()]);
    }
}
