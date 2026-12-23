<?php

use App\Models\BankAccount;
use App\Models\Order;
use Illuminate\View\ViewException;

beforeEach(function () {
    $this->order = (new Order([
        'order_number' => 'NS-20261223-0001',
        'customer_name' => 'Andi <Budi>',
        'customer_email' => 'andi@example.test',
        'item_name' => 'Statistika Bisnis',
        'course_package_id' => 1,
        'student_count' => 11,
        'included_students' => 9,
        'base_price' => 900000,
        'extra_student_price' => 100000,
        'total_price' => 1100000,
        'status' => 'paid',
        'payment_submitted_at' => '2026-12-23 08:00:00 UTC',
        'reviewed_at' => '2026-12-23 09:15:00 UTC',
    ]))->setRelation('bankAccount', new BankAccount([
        'bank_name' => 'Bank Contoh',
        'account_number' => '1234567890',
        'account_holder' => 'NAVA Study',
    ]));
});

test('preview only shows payment receipts', function (string $path, string $item) {
    $this->get('/invoice/preview'.$path)
        ->assertOk()
        ->assertViewIs('invoice')
        ->assertSeeText(['Bukti pembayaran', $item, 'Lunas'])
        ->assertDontSeeText(['CONTOH', 'simulasi', 'demo', 'Invoice', 'Menunggu verifikasi']);
})->with([
    ['', 'Paket belajar'],
    ['/kelas/paid', 'Paket belajar'],
    ['/digital', 'Produk digital'],
    ['/digital/paid', 'Produk digital'],
]);

test('invoice preview rejects unsupported variants', function () {
    $this->get('/invoice/preview/123')->assertNotFound();
    $this->get('/invoice/preview/kelas/pending')->assertNotFound();
});

test('course receipt shows verified time and extra participants without exposing the bank number', function () {
    $this->view('invoice', ['order' => $this->order])
        ->assertSee('Andi <Budi>')
        ->assertSeeText(['Bukti pembayaran', 'Lunas', '16.15 WIB', 'Peserta tambahan', 'Rp200.000', 'Rp1.100.000'])
        ->assertDontSeeText('1234567890');
});

test('digital receipt shows access instructions without class fees', function () {
    $this->order->fill(['course_package_id' => null, 'digital_product_id' => 1, 'student_count' => null, 'base_price' => 49000, 'total_price' => 49000]);

    $this->view('invoice', ['order' => $this->order])
        ->assertSeeText(['Produk digital', 'Google Drive', 'Rp49.000'])
        ->assertDontSeeText('peserta');
});

test('receipt requires a verification timestamp', function () {
    $this->order->reviewed_at = null;

    $this->view('invoice', ['order' => $this->order]);
})->throws(ViewException::class, 'Pesanan tidak dapat diterbitkan');

test('other statuses cannot produce a receipt', function (string $status) {
    $this->order->status = $status;

    $this->view('invoice', ['order' => $this->order]);
})->with(['pending', 'rejected', 'refunded', 'refund_pending'])->throws(ViewException::class, 'Pesanan tidak dapat diterbitkan');
