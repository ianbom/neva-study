<?php

use App\Jobs\SendStudyMessage;
use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\DigitalProduct;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Subject;
use App\Models\User;
use App\Services\PaymentReceipt;
use Illuminate\Http\UploadedFile;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->withoutVite();
    Storage::fake('local');
    Http::preventStrayRequests();
    config([
        'inertia.ssr.enabled' => false,
        'mail.default' => 'smtp', 'mail.mailers.smtp' => ['transport' => 'array', 'username' => 'test', 'password' => 'test'],
        'services.study.enabled' => true, 'services.study.fonnte' => 'test',
    ]);
    Mail::purge('smtp');
    $this->outbox = Mail::mailer('smtp')->getSymfonyTransport()->messages();
    $this->bank = BankAccount::create(['bank_name' => 'Bank Uji', 'account_number' => '1234567890', 'account_holder' => 'NAVA', 'is_active' => true]);
});

function submitStudyOrder(bool $course): Order
{
    if ($course) {
        $package = CoursePackage::create(['subject_id' => Subject::create(['name' => 'Statistika'])->id,
            'name' => 'Paket Statistika', 'base_price' => 900000, 'included_students' => 9, 'extra_student_price' => 100000, 'is_active' => true]);
        $package->sessions()->create(['session_number' => 1, 'mentor_id' => User::factory()->create()->id,
            'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);
        $url = route('checkout.show', $package);
    } else {
        $product = DigitalProduct::create(['name' => 'Modul Statistika', 'price' => 49000, 'type' => 'pdf',
            'drive_url' => 'https://drive.google.com/private', 'is_active' => true]);
        $url = route('checkout.product.show', $product);
    }
    $payload = ['token' => test()->get($url)->inertiaProps('token'), 'name' => 'Ana', 'email' => 'ana@example.test',
        'whatsapp' => '081234567890', 'bank_account_id' => test()->bank->id, 'image' => UploadedFile::fake()->image('proof.png')];
    if ($course) {
        $payload['students'] = 11;
    }
    $payload['_token'] = session()->token();
    test()->post($url, $payload)->assertRedirect(route('checkout.success'));
    test()->post($url, $payload)->assertRedirect(route('checkout.success'));
    expect(Notification::where('type', 'payment_submitted')->count())->toBe(2);
    test()->actingAs(User::factory()->create(['role' => 'admin']));

    return Order::sole();
}

function deliverStudyMessages(string $type): void
{
    foreach (Notification::where('type', $type)->get() as $notice) {
        $job = new SendStudyMessage($notice->id);
        $job->handle();
        $job->handle();
    }
}

test('both channels acknowledge a checkout and only email attaches a reusable private receipt', function (bool $course) {
    Http::fake(['api.fonnte.com/*' => Http::response(['status' => true, 'id' => ['ok']])]);
    $order = submitStudyOrder($course);
    deliverStudyMessages('payment_submitted');
    $message = $this->outbox->sole()->getOriginalMessage();
    expect($message->getTo()[0]->getAddress())->toBe('ana@example.test')
        ->and($message->getTextBody())->toContain('Ana', $order->order_number, $order->item_name, 'sedang memeriksa')
        ->and($message->getAttachments())->toBeEmpty();
    $this->post('/pesanan/'.$order->order_number.'/verifikasi', ['decision' => 'approve', 'confirmed' => 1])->assertSessionHasNoErrors();
    $receiptId = $order->refresh()->payment_receipt_file_id;
    expect($receiptId)->not->toBeNull();
    $response = $this->get(route('admin.receipt', $order->order_number));
    $response->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($response->headers->get('Content-Disposition'))->toStartWith('inline');
    deliverStudyMessages('payment_approved');
    Http::assertSentCount(2);
    Http::assertSent(fn ($r) => $r['target'] === '6281234567890' && str_contains($r['message'], 'disetujui') && ! isset($r['file']));
    expect($this->outbox)->toHaveCount(2);
    $approved = $this->outbox->last()->getOriginalMessage();
    $file = $order->refresh()->paymentReceiptFile;
    $attachment = $approved->getAttachments()[0];
    expect($file->id)->toBe($receiptId)->and($response->streamedContent())->toBe($attachment->getBody());
    expect($approved->getTextBody())->toContain($course ? 'Cek Pesanan' : 'Google Drive')
        ->and($order->access_code_encrypted)->toBeNull()
        ->and($attachment->getFilename())->toBe("Bukti-Pembayaran-{$order->order_number}.pdf")
        ->and($attachment->getBody())->toStartWith('%PDF-')->toBe(Storage::disk('local')->get($file->path))
        ->and(app(PaymentReceipt::class)->forOrder($order)->id)->toBe($file->id);
    $this->get($file->url())->assertNotFound();
    $this->actingAs(User::factory()->create(['role' => 'mentor']))
        ->get(route('admin.receipt', $order->order_number))->assertForbidden();
})->with([true, false]);

test('admin can issue missing receipts for older paid orders only', function () {
    $order = submitStudyOrder(false);
    $url = route('admin.receipt', $order->order_number);
    $this->get($url)->assertNotFound();
    $order->update(['status' => 'paid', 'reviewed_at' => now(), 'delivery_enabled' => false]);
    $this->get($url)->assertOk();
    $file = $order->refresh()->paymentReceiptFile;
    Storage::disk('local')->assertExists($file->path);
    Storage::disk('local')->delete($file->path);
    $this->get($url)->assertOk();
    expect($order->refresh()->payment_receipt_file_id)->toBe($file->id);
    Storage::disk('local')->assertExists($order->paymentReceiptFile->path);
    $this->app['auth']->forgetGuards();
    $this->flushSession()->get($url)->assertRedirect(route('login'));
    Http::assertNothingSent();
    expect($this->outbox)->toBeEmpty();
});

test('a fast rejection cancels stale messages and retrying Fonnte does not repeat the email', function (bool $course) {
    Http::fake(['api.fonnte.com/*' => Http::sequence()->push(['status' => false])->push(['status' => true])]);
    $order = submitStudyOrder($course);
    $this->post('/pesanan/'.$order->order_number.'/verifikasi', ['decision' => 'reject', 'reason' => 'Mutasi tidak ditemukan'])->assertSessionHasNoErrors();
    deliverStudyMessages('payment_submitted');
    deliverStudyMessages('payment_rejected');
    expect(Notification::where('status', 'cancelled')->count())->toBe(2);
    $failed = Notification::where('status', 'failed')->sole();
    $this->post(route('admin.retry', $failed))->assertSessionHasNoErrors();
    deliverStudyMessages('payment_rejected');
    expect($this->outbox->sole()->getOriginalMessage()->getTextBody())->toContain('Mutasi tidak ditemukan')
        ->and($failed->refresh()->status)->toBe('sent');
    Http::assertSentCount(2);
})->with([true, false]);

test('completed refund attaches only the original private transfer image to email', function () {
    Http::fake();
    $order = submitStudyOrder(false);
    $url = '/pesanan/'.$order->order_number;
    $this->post($url.'/verifikasi', ['decision' => 'refund', 'confirmed' => 1])->assertSessionHasNoErrors();
    $image = UploadedFile::fake()->image('refund.png');
    $this->post($url.'/refund', ['time' => now('Asia/Jakarta')->format('Y-m-d\TH:i'), 'reason' => 'Ganda',
        'amount' => $order->total_price, 'image' => $image])->assertSessionHasNoErrors();
    deliverStudyMessages('refund_completed');
    $attachment = $this->outbox->sole()->getOriginalMessage()->getAttachments()[0];
    expect($attachment->getBody())->toBe($image->get())->and($attachment->getFilename())->toBe("Bukti-Refund-{$order->order_number}.png");
    Http::assertNothingSent();
});

test('a new local simulation can receive messages', function () {
    Http::fake(['api.fonnte.com/*' => Http::response(['status' => true])]);
    $this->app->detectEnvironment(fn () => 'local');
    $this->bank->update(['account_holder' => 'NAVA Study (Contoh)']);
    $order = submitStudyOrder(false);
    expect($order->is_demo)->toBeTrue()->and($order->delivery_enabled)->toBeTrue();
    deliverStudyMessages('payment_submitted');
    Http::assertSentCount(1);
    expect($this->outbox)->toHaveCount(1);
});

test('SMTP failure preserves the PDF and a retry sends it without repeating WhatsApp', function () {
    Http::fake(['api.fonnte.com/*' => Http::response(['status' => true])]);
    $order = submitStudyOrder(true);
    $this->post('/pesanan/'.$order->order_number.'/verifikasi', ['decision' => 'approve', 'confirmed' => 1])->assertSessionHasNoErrors();
    $fail = true;
    Event::listen(MessageSending::class, function () use (&$fail) {
        if ($fail) {
            return false;
        }
    });
    deliverStudyMessages('payment_approved');
    $receipt = $order->refresh()->payment_receipt_file_id;
    expect($receipt)->not->toBeNull()->and($this->outbox)->toBeEmpty();
    $fail = false;
    $this->post(route('admin.retry', Notification::where('status', 'failed')->sole()))->assertSessionHasNoErrors();
    deliverStudyMessages('payment_approved');
    expect($order->refresh()->payment_receipt_file_id)->toBe($receipt)->and($this->outbox)->toHaveCount(1);
    Http::assertSentCount(1);
});
