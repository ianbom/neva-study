<?php

use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CoursesController;
use App\Http\Controllers\DigitalProductsController;
use App\Http\Controllers\InvoicePreviewController;
use App\Http\Controllers\OrderLookupController;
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
Route::prefix('cek-pesanan')->name('order-lookup.')->controller(OrderLookupController::class)->group(function (): void {
    Route::get('/', 'show')->block()->name('show');
    Route::post('/', 'store')->block()->middleware('throttle:5,1,order-lookup')->name('store');
    Route::delete('/', 'destroy')->block()->name('destroy');
    Route::post('/sesi/{session}/perubahan', 'propose')->block()->whereNumber('session')->middleware('throttle:10,1')->name('propose');
});

if (app()->environment('local', 'testing')) {
    Route::get('/invoice/preview/{type?}/{status?}', InvoicePreviewController::class)
        ->whereIn('type', ['kelas', 'digital'])
        ->whereIn('status', ['paid'])
        ->name('invoice.preview');
}

Route::middleware(['auth', 'verified', 'can:admin'])->group(function (): void {
    $catalog = ['mata-pelajaran', 'mentor', 'rekening-bank', 'paket-belajar', 'produk-digital'];
    $forms = ['paket-belajar', 'produk-digital'];
    $orderPages = [
        'pesanan', 'pesanan-kelas', 'pesanan-produk-digital', 'verifikasi-kelas',
        'verifikasi-produk-digital', 'refund-kelas', 'refund-produk-digital', 'akses-drive',
    ];

    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::name('admin.')->group(function () use ($catalog, $forms, $orderPages): void {
        Route::get('{page}', DashboardController::class)
            ->whereIn('page', [...$catalog, ...$orderPages, 'jadwal-belajar', 'perubahan-jadwal', 'pelajar', 'notifikasi'])
            ->name('pages.index');
        Route::get('{page}/tambah', DashboardController::class)
            ->whereIn('page', $forms)->defaults('action', 'create')->name('pages.create');
        Route::get('{page}/{id}/edit', DashboardController::class)
            ->whereIn('page', $forms)->whereNumber('id')->defaults('action', 'edit')->name('pages.edit');
        Route::get('notifikasi/{id}', DashboardController::class)
            ->whereNumber('id')->defaults('page', 'notifikasi')->name('pages.notification');
        Route::get('{page}/{id}', DashboardController::class)
            ->whereIn('page', $orderPages)->where('id', '[A-Za-z0-9_-]{1,40}')->name('pages.show');

        Route::post('{kind}', [CatalogController::class, 'save'])->whereIn('kind', $catalog)->name('catalog.store');
        Route::patch('{kind}/{id}', [CatalogController::class, 'save'])->whereIn('kind', $catalog)->whereNumber('id')->name('catalog.update');
        Route::patch('jadwal-belajar/sesi/{session}', [ScheduleController::class, 'update'])->whereNumber('session')->name('session');
        Route::post('perubahan-jadwal/{change}/keputusan', [ScheduleController::class, 'decide'])->whereNumber('change')->name('change');
        Route::get('pesanan/{order:order_number}/bukti-pembayaran', [OrderController::class, 'receipt'])->can('manage', 'order')->name('receipt');
        Route::post('pesanan/{order:order_number}/verifikasi', [OrderController::class, 'review'])->can('manage', 'order')->name('review');
        Route::post('pesanan/{order:order_number}/refund', [OrderController::class, 'refund'])->can('manage', 'order')->name('refund');
        Route::post('akses-drive/{order:order_number}/undangan', [OrderController::class, 'invite'])->can('manage', 'order')->name('invite');
        Route::get('berkas/{file}', [OrderController::class, 'file'])->whereNumber('file')->name('file');
        Route::post('notifikasi/{notification}/ulang', [OrderController::class, 'retry'])->whereNumber('notification')->name('retry');
    });
});

require __DIR__.'/settings.php';
