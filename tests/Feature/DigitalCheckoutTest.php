<?php

use App\Models\BankAccount;
use App\Models\DigitalProduct;
use App\Models\File;
use App\Models\Order;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
    Storage::fake('local');
    $this->bank = BankAccount::create([
        'bank_name' => 'Bank Uji', 'account_number' => '00123', 'account_holder' => 'NAVA', 'is_active' => true,
    ]);
    $this->product = DigitalProduct::create([
        'name' => 'Materi Statistika', 'price' => 49000, 'type' => 'pdf',
        'drive_url' => 'https://drive.google.com/private', 'is_active' => true,
    ]);
    $this->url = route('checkout.product.show', $this->product);
});

function digitalPayment(): array
{
    return [
        'token' => test()->get(test()->url)->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('checkout')->missing('course')->missing('product.drive_url')
            ->where('product.id', test()->product->id)->where('product.price', 49000)
        )->inertiaProps('token'),
        'name' => 'Anisa', 'email' => 'Anisa@example.test', 'whatsapp' => '081234567890',
        'bank_account_id' => test()->bank->id,
        'image' => UploadedFile::fake()->image('transfer.png'),
    ];
}

test('digital checkout snapshots one product per form and permits a new purchase', function (string $type) {
    $this->product->update(['type' => $type]);
    $first = digitalPayment();
    $this->post($this->url, $first)->assertRedirect(route('checkout.success'));
    $this->post($this->url, $first)->assertRedirect(route('checkout.success'));
    $order = Order::sole();
    expect($order->digital_product_id)->toBe($this->product->id)
        ->and($order->course_package_id)->toBeNull()
        ->and($order->student_count)->toBeNull()
        ->and($order->included_students)->toBeNull()
        ->and($order->extra_student_price)->toBeNull()
        ->and($order->customer_whatsapp)->toBe('6281234567890')
        ->and($order->customer_email)->toBe('anisa@example.test')
        ->and($order->status)->toBe('pending');
    $proof = File::sole();
    Storage::disk('local')->assertExists($proof->path);
    $this->get($proof->url())->assertRedirect(route('login'));
    $second = digitalPayment();
    $this->product->update(['price' => 60000]);
    $this->post($this->url, $second)->assertRedirect(route('checkout.success'));
    expect(Order::count())->toBe(2)->and(Order::latest('id')->first()->total_price)->toBe(49000);
})->with(['pdf', 'video']);

test('only the buyer session sees the digital receipt and invitation status without private links', function () {
    $this->post($this->url, digitalPayment())->assertRedirect(route('checkout.success'));
    $order = Order::sole();
    $url = '/pesanan/'.$order->order_number;
    $this->get('/checkout/success')->assertInertia(fn (Assert $page) => $page
        ->where('receipt', ['number' => $order->order_number, 'name' => $order->item_name, 'total' => 49000,
            'demo' => false, 'status' => 'pending', 'email' => 'anisa@example.test', 'invited' => false, 'reason' => null]));
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $this->post($url.'/verifikasi', ['decision' => 'approve', 'confirmed' => 1])->assertSessionHasNoErrors();
    expect($order->refresh()->access_code_hash)->toBeNull();
    $this->get('/checkout/success')->assertInertia(fn (Assert $page) => $page
        ->where('receipt.status', 'paid')->where('receipt.invited', false));
    $this->post(route('admin.invite', $order->order_number))->assertSessionHasNoErrors();
    $this->get('/checkout/success')->assertInertia(fn (Assert $page) => $page
        ->where('receipt.invited', true)->missing('receipt.drive_url'));
    expect($order->invitation->invited_email)->toBe('anisa@example.test');
    $this->flushSession();
    $this->get('/checkout/success')->assertRedirect(route('courses'));
});

test('digital checkout rejects invalid and tampered requests and shows rejection reason', function () {
    $payload = digitalPayment();
    $this->post($this->url, ['whatsapp' => '', 'delivery_enabled' => true] + $payload)->assertSessionHasErrors(['whatsapp', 'delivery_enabled']);
    $this->post($this->url, [
        'email' => 'bad', 'whatsapp' => 'bad', 'students' => 1, 'price' => 10, 'status' => 'paid',
        'image' => UploadedFile::fake()->createWithContent('bad.jpg', 'invalid'),
    ] + $payload)->assertSessionHasErrors(['email', 'whatsapp', 'students', 'price', 'status', 'image']);
    $this->post('/courses/'.$this->product->id.'/checkout', ['students' => 1, 'whatsapp' => '081234567890'] + $payload)
        ->assertSessionHasErrors('checkout');
    expect(Order::count())->toBe(0)->and(File::count())->toBe(0);
    $this->post($this->url, $payload)->assertRedirect(route('checkout.success'));
    $this->actingAs(User::factory()->create(['role' => 'admin']))
        ->post('/pesanan/'.Order::sole()->order_number.'/verifikasi', ['decision' => 'reject', 'reason' => 'Mutasi tidak ditemukan.'])
        ->assertSessionHasNoErrors();
    $this->get('/checkout/success')->assertInertia(fn (Assert $page) => $page
        ->where('receipt.status', 'rejected')->where('receipt.reason', 'Mutasi tidak ditemukan.'));
});

test('unavailable products and missing banks cannot start checkout', function () {
    $this->bank->update(['is_active' => false]);
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('banks', [])->where('token', null));
    $this->bank->update(['is_active' => true]);
    $this->product->update(['is_active' => false]);
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('product', null)->where('token', null));
    $this->product->update(['is_active' => true, 'subject_id' => Subject::create(['name' => 'Kimia', 'is_active' => false])->id]);
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('product', null)->where('token', null));
});
