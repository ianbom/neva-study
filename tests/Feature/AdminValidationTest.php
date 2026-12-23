<?php

use App\Models\CoursePackage;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\StudySeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->actingAs(User::factory()->create(['role' => 'admin']));
});

test('catalog errors identify the invalid field in Indonesian', function (string $kind, array $fields, string $key, string $error) {
    $this->post(route('admin.catalog', ['kind' => $kind]), $fields)->assertSessionHasErrors([$key => $error]);
})->with([
    ['mata-pelajaran', [], 'name', 'Nama mata pelajaran wajib diisi.'],
    ['mentor', ['phone' => 'abc'], 'phone', 'Nomor WhatsApp harus terdiri dari 8 sampai 15 digit, dengan tanda + opsional di awal.'],
    ['mentor', ['password' => 'password123', 'password_confirmation' => 'salah'], 'password', 'Konfirmasi kata sandi tidak cocok.'],
    ['rekening-bank', ['number' => '123-456'], 'number', 'Nomor rekening harus terdiri dari 1 sampai 50 digit tanpa spasi.'],
    ['paket-belajar', ['included' => 0], 'included', 'Jumlah peserta dasar harus antara 1 dan 9999.'],
    ['paket-belajar', ['price' => -1], 'price', 'Harga minimal 0.'],
    ['paket-belajar', [], 'sessions', 'Tambahkan minimal satu pertemuan.'],
    ['produk-digital', ['format' => 'mp4'], 'format', 'Pilih format Video atau PDF.'],
    ['produk-digital', ['drive' => 'https://example.com/drive'], 'drive', 'Tautan harus diawali https://drive.google.com/ dan memuat lokasi materi.'],
]);

test('nested session errors specify the failing session without persisting any package', function () {
    $subject = Subject::create(['name' => 'Fisika']);
    $mentor = User::factory()->create();
    $session = ['title' => 'Fisika', 'mentor' => $mentor->id, 'date' => '2030-02-12', 'start' => '09:00', 'end' => '10:00'];
    $this->post('/admin/catalog/paket-belajar', [
        'name' => 'Fisika', 'subject' => $subject->id, 'price' => 950000, 'active' => 1, 'included' => 9, 'extra' => 100000,
        'sessions' => [$session, ['date' => '2030-02-30', 'end' => '08:00'] + $session],
    ])->assertSessionHasErrors([
        'sessions.1.date' => 'Tanggal sesi ke-2 tidak valid. Gunakan format YYYY-MM-DD.',
        'sessions.1.end' => 'Jam selesai sesi ke-2 harus setelah jam mulai.',
    ]);
    expect(CoursePackage::count())->toBe(0);
});

test('invalid dashboard filters return safe validation responses', function () {
    $this->getJson('/dashboard?page=jadwal-belajar&date=2030-02-30&p=0&sort=unknown')->assertUnprocessable()->assertJsonValidationErrors(['date', 'p', 'sort']);
});

test('invalid decisions and refunds leave the order unchanged', function () {
    Storage::fake('public');
    Storage::fake('local');
    $this->seed(StudySeeder::class);
    $path = '/admin/orders/ORD-7116/';
    $this->post($path.'review', ['decision' => 'reject'])->assertSessionHasErrors(['reason' => 'Tuliskan alasan penolakan pembayaran.']);
    $this->post($path.'review', ['decision' => 'approve'])->assertSessionHasErrors(['confirmed' => 'Centang konfirmasi setelah memeriksa mutasi rekening.']);
    $this->post($path.'refund', ['time' => 'kemarin', 'amount' => -1, 'image' => UploadedFile::fake()->image('test.png')->size(5121)])->assertSessionHasErrors([
        'time' => 'Masukkan tanggal dan jam transfer balik yang valid dalam WIB.',
        'amount' => 'Nominal refund minimal Rp1.',
        'image' => 'Ukuran gambar maksimal 5 MB.',
    ]);
    $this->assertDatabaseHas('orders', ['order_number' => 'ORD-7116', 'status' => 'pending']);
    $this->post('/admin/changes/1', ['decision' => 'rejected'])->assertSessionHasErrors(['note' => 'Tuliskan alasan penolakan perubahan jadwal.']);
    $this->post('/admin/orders/ORD-7142/invite', ['email' => 'fake@example.com'])->assertSessionHasErrors('email');
    $this->post('/admin/notifications/1/retry', ['recipient' => 'fake@example.com'])->assertSessionHasErrors('recipient');
});
