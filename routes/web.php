<?php

use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CoursesController;
use App\Http\Controllers\DigitalProductsController;
use App\Http\Controllers\InvoicePreviewController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::get('/courses', CoursesController::class)->name('courses');
Route::get('/courses/{course}/checkout', [CheckoutController::class, 'show'])->whereNumber('course')->name('checkout.show');
Route::post('/courses/{course}/checkout', [CheckoutController::class, 'store'])->whereNumber('course')->middleware('throttle:10,1')->name('checkout.store');
Route::get('/checkout/success', [CheckoutController::class, 'success'])->name('checkout.success');
Route::get('/digital-products', DigitalProductsController::class)->name('digital-products');
Route::get('/digital-products/{product}/checkout', [CheckoutController::class, 'showProduct'])->whereNumber('product')->name('checkout.product.show');
Route::post('/digital-products/{product}/checkout', [CheckoutController::class, 'storeProduct'])->whereNumber('product')->middleware('throttle:10,1')->name('checkout.product.store');
Route::inertia('/about', 'about')->name('about');

if (app()->environment('local', 'testing')) {
    Route::get('/invoice/preview/{type?}/{status?}', InvoicePreviewController::class)
        ->whereIn('type', ['kelas', 'digital'])
        ->whereIn('status', ['paid'])
        ->name('invoice.preview');
}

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
