<?php

use App\Models\BankAccount;
use App\Models\CoursePackage;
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
        'bank_name' => 'BNI', 'account_number' => '00123', 'account_holder' => 'NAVA', 'is_active' => true,
    ]);
    $this->package = CoursePackage::create([
        'subject_id' => Subject::create(['name' => 'Statistika'])->id,
        'name' => 'Statistika A', 'base_price' => 900000, 'included_students' => 9,
        'extra_student_price' => 100000, 'is_active' => true,
    ]);
    $this->package->sessions()->create([
        'session_number' => 1, 'mentor_id' => User::factory()->create()->id,
        'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour(),
    ]);
    $this->url = route('checkout.show', $this->package);
});

function coursePayment(): array
{
    return [
        'token' => test()->get(test()->url)->assertOk()->inertiaProps('token'),
        'name' => 'Anisa', 'whatsapp' => '0812-3456-7890', 'email' => 'anisa@example.test',
        'bank_account_id' => test()->bank->id, 'students' => 12,
        'image' => UploadedFile::fake()->image('transfer.jpg'),
    ];
}

test('guest checkout calculates the fee and stores one private proof per form', function (int $students, int $total) {
    $this->get('/checkout/success')->assertRedirect(route('courses'));
    $payload = ['students' => $students] + coursePayment();
    $this->post($this->url, $payload)->assertRedirect(route('checkout.success'));
    $this->post($this->url, $payload)->assertRedirect(route('checkout.success'));
    $order = Order::sole();
    $file = File::sole();
    expect($order->status)->toBe('pending')
        ->and($order->access_code_hash)->toBeNull()
        ->and($order->total_price)->toBe($total)
        ->and($order->is_demo)->toBeFalse()
        ->and($order->customer_whatsapp)->toBe('6281234567890')
        ->and($file->disk)->toBe('local');
    Storage::disk('local')->assertExists($file->path);
    $this->get($file->url())->assertRedirect(route('login'));
    $this->get('/checkout/success')->assertInertia(fn (Assert $page) => $page
        ->component('checkout-success')->where('receipt', [
            'number' => $order->order_number, 'name' => 'Statistika A', 'total' => $total, 'demo' => false, 'status' => 'pending',
        ]));
    $this->flushSession();
    $this->get('/checkout/success')->assertRedirect(route('courses'));
})->with([[1, 900000], [9, 900000], [10, 1000000], [12, 1200000]]);

test('checkout rejects invalid contact, proof, injected prices, unknown banks and foreign forms', function () {
    $payload = coursePayment();
    $this->from($this->url)->post($this->url, [
        'name' => '', 'whatsapp' => 'invalid', 'email' => 'wrong', 'students' => 0, 'price' => 1,
        'total_price' => 1, 'status' => 'paid', 'image' => UploadedFile::fake()->createWithContent('proof.png', 'invalid'),
    ] + $payload)->assertSessionHasErrors(['name', 'email', 'whatsapp', 'students', 'price', 'total_price', 'status', 'image']);
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('token', $payload['token']));
    $this->post($this->url, ['students' => 1.5, 'image' => UploadedFile::fake()->image('proof.jpg')->size(5121)] + $payload)
        ->assertSessionHasErrors(['students', 'image']);
    $this->post($this->url, ['bank_account_id' => 98765] + $payload)->assertSessionHasErrors('bank_account_id');
    $this->post('/courses/999/checkout', $payload)->assertSessionHasErrors('checkout');
    $this->flushSession();
    $this->post($this->url, $payload)->assertSessionHasErrors('checkout');
    expect(Order::count())->toBe(0)->and(File::count())->toBe(0);
});

test('a changed bank identity blocks submission', function () {
    $payload = coursePayment();
    $this->bank->update(['account_number' => '00987']);
    $this->post($this->url, $payload)->assertSessionHasErrors('checkout');
    expect(File::count())->toBe(0);
    expect(Order::count())->toBe(0);
});

test('deactivation alone allows reconciliation at the original price only for an open form', function () {
    $payload = coursePayment();
    $this->bank->update(['is_active' => false]);
    $this->package->update(['base_price' => 2000000]);
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('banks', [])->where('token', null));
    $this->post($this->url, $payload)->assertRedirect(route('checkout.success'));
    $order = Order::sole();
    expect($order->total_price)->toBe(1200000);
    $this->actingAs(User::factory()->create(['role' => 'admin']))
        ->get('/dashboard?page=pesanan&id='.$order->order_number)
        ->assertInertia(fn (Assert $page) => $page->where('admin.banks.0.active', false)->where('admin.orders.0.priceChanged', true));
    $this->get($order->paymentProofFile->url())->assertOk();
});

test('sold courses close new checkout but accept a second previously opened proof for manual refund review', function () {
    $this->bank->update(['account_holder' => 'NAVA Study (Contoh)']);
    $first = coursePayment();
    $second = coursePayment();
    $this->post($this->url, $first)->assertRedirect(route('checkout.success'));
    $winner = Order::sole();
    expect($winner->is_demo)->toBeTrue();
    $admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($admin)->post('/admin/orders/'.$winner->order_number.'/review', ['decision' => 'approve', 'confirmed' => 1])->assertSessionHasNoErrors();
    $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('course', null)->where('token', null));
    $this->post($this->url, $second)->assertRedirect(route('checkout.success'));
    $late = Order::where('status', 'pending')->sole();
    $this->post('/admin/orders/'.$late->order_number.'/review', ['decision' => 'duplicate', 'confirmed' => 1])->assertSessionHasNoErrors();
    expect($late->refresh()->status)->toBe('refund_pending');
});
