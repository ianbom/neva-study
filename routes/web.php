<?php

use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ScheduleController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::inertia('/courses', 'courses')->name('courses');
Route::inertia('/about', 'about')->name('about');

Route::middleware(['auth', 'verified', 'can:admin'])->group(function (): void {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::prefix('admin')->name('admin.')->group(function (): void {
        Route::post('catalog/{kind}/{id?}', [CatalogController::class, 'save'])->whereIn('kind', ['mentor', 'rekening-bank', 'mata-pelajaran', 'paket-belajar', 'produk-digital'])->whereNumber('id')->name('catalog');
        Route::post('sessions/{session}', [ScheduleController::class, 'update'])->name('session');
        Route::post('changes/{change}', [ScheduleController::class, 'decide'])->name('change');
        Route::post('orders/{order:order_number}/review', [OrderController::class, 'review'])->can('manage', 'order')->name('review');
        Route::post('orders/{order:order_number}/refund', [OrderController::class, 'refund'])->can('manage', 'order')->name('refund');
        Route::post('orders/{order:order_number}/invite', [OrderController::class, 'invite'])->can('manage', 'order')->name('invite');
        Route::get('files/{file}', [OrderController::class, 'file'])->name('file');
        Route::post('notifications/{notification}/retry', [OrderController::class, 'retry'])->name('retry');
    });
});

require __DIR__.'/settings.php';
