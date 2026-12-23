<?php

use App\Http\Requests\OrderLookupRequest;
use App\Jobs\SendStudyMessage;
use App\Models\CourseSession;
use App\Models\Notification;
use App\Models\Order;
use App\Models\ScheduleChange;
use App\Models\User;
use App\Services\ScheduleService;
use Database\Seeders\StudySeeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    Storage::fake('local');
    Storage::fake('public');
    Http::preventStrayRequests();
    $this->seed(StudySeeder::class);
});

test('order lookup normalizes both checkout and legacy pairs without sharing credentials', function () {
    $order = Order::where('order_number', 'ORD-7100')->sole();
    $this->get('/cek-pesanan')->assertOk()->assertInertia(fn (Assert $page) => $page->where('order', null));
    $sessionId = session()->getId();
    $this->post('/cek-pesanan', ['order_number' => ' ord - 7100 ', 'whatsapp' => '+62 (800) 000-01000'])
        ->assertRedirect('/cek-pesanan')->assertSessionHasNoErrors();
    expect(session()->getId())->not->toBe($sessionId);
    $this->get('/cek-pesanan')
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertDontSee($order->order_number)
        ->assertDontSee($order->customer_email)
        ->assertDontSee($order->customer_whatsapp)
        ->assertInertia(fn (Assert $page) => $page->component('order-lookup')
            ->where('order.name', $order->item_name)->where('order.status', 'paid')
            ->where('order.participants', $order->student_count)->has('order.sessions', 4));

    $this->travel(29)->minutes();
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page->where('order.status', 'paid'));
    $this->travel(30)->minutes();
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page->where('order', null));

    $order->update(['order_number' => 'ORD-A01B23456789CDEF', 'customer_whatsapp' => '6280000001000']);
    $this->post('/cek-pesanan', ['order_number' => 'ord-a01b23456789cdef', 'whatsapp' => '0800 0000 1000'])
        ->assertSessionHasNoErrors();
    $this->delete('/cek-pesanan')->assertRedirect('/cek-pesanan');
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page->where('order', null));
});

test('order lookup rejects credentials uniformly and limits attempts', function () {
    Order::where('order_number', 'ORD-7142')->update(['customer_whatsapp' => '6280000001000']);
    foreach (['tidak valid', 'ORD-7142', 'ORD-9999', 'ORD-7101', 'ORD-7102'] as $number) {
        $this->post('/cek-pesanan', ['order_number' => $number, 'whatsapp' => '6280000001000'])
            ->assertRedirect('/cek-pesanan')
            ->assertSessionHasErrors(['lookup' => OrderLookupRequest::ERROR])
            ->assertSessionMissing('_old_input');
    }
    $this->post('/cek-pesanan', ['order_number' => 'ORD-7100', 'whatsapp' => '6280000001000'])->assertTooManyRequests();
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page->where('order', null));
});

test('unpaid course orders only show payment status and any rejection reason', function (string $number, string $status) {
    $order = Order::where('order_number', $number)->sole();
    $this->post('/cek-pesanan', ['order_number' => $number, 'whatsapp' => $order->customer_whatsapp])->assertSessionHasNoErrors();
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page->where('order.status', $status)
        ->where('order.participants', null)->has('order.sessions', 0)
        ->where('order.reason', $order->rejection_reason));
    $session = $order->coursePackage->sessions()->firstOrFail();
    $this->post(route('order-lookup.propose', $session), [
        'original' => ScheduleService::revision($session), 'date' => '2030-01-01', 'start' => '12:00', 'reason' => 'Ujian',
    ])->assertNotFound();
})->with([['ORD-7116', 'pending'], ['ORD-7121', 'refund_pending'], ['ORD-7124', 'refunded'], ['ORD-7129', 'rejected']]);

test('schedule proposal preserves the current session, validates revision and waits for an admin decision', function () {
    $order = Order::where('order_number', 'ORD-7100')->sole();
    $session = $order->coursePackage->sessions()->orderBy('session_number')->firstOrFail();
    $other = CourseSession::where('course_package_id', '!=', $order->course_package_id)->firstOrFail();
    $starts = now()->addDays(30)->startOfHour();
    $session->update(['starts_at' => $starts, 'ends_at' => $starts->addMinutes(90)]);
    $target = $starts->addDay()->setTimezone('Asia/Jakarta');
    $input = ['original' => ScheduleService::revision($session), 'date' => $target->toDateString(),
        'start' => $target->format('H:i'), 'reason' => 'Ada ujian'];
    $url = route('order-lookup.propose', $session);
    $this->post($url, $input)->assertRedirect('/cek-pesanan')->assertSessionHasErrors('lookup');
    $this->post('/cek-pesanan', ['order_number' => $order->order_number, 'whatsapp' => $order->customer_whatsapp])->assertSessionHasNoErrors();
    $this->post(route('order-lookup.propose', $other), $input)->assertNotFound();
    $this->from('/cek-pesanan')->post($url, [...$input, 'original' => str_repeat('0', 64)])->assertSessionHasErrors('session');
    $this->post($url, [...$input, 'reason' => ' '])->assertSessionHasErrors('reason');
    $this->post($url, [...$input, 'date' => now()->subDay()->toDateString()])->assertSessionHasErrors('start');
    $this->post($url, [...$input, 'date' => $target->subDay()->toDateString()])->assertSessionHasErrors('start');
    $this->post($url, $input)->assertRedirect('/cek-pesanan')->assertSessionHasNoErrors();
    $change = ScheduleChange::latest('id')->firstOrFail();
    expect($change->status)->toBe('pending')->and($change->new_starts_at->eq($target))->toBeTrue()
        ->and($change->new_ends_at->eq($target->addMinutes(90)))->toBeTrue()
        ->and($change->new_mentor_id)->toBe($session->mentor_id)
        ->and($session->refresh()->starts_at->eq($starts))->toBeTrue();
    $this->post($url, $input)->assertSessionHasErrors('session');

    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $decision = route('admin.change', $change);
    $other->update(['mentor_id' => $session->mentor_id, 'starts_at' => $target->utc(), 'ends_at' => $target->utc()->addHour()]);
    $this->post($decision, ['decision' => 'approved'])->assertSessionHasErrors('start');
    $this->post($decision, ['decision' => 'rejected'])->assertSessionHasErrors('note');
    $this->post($decision, ['decision' => 'rejected', 'note' => 'Tutor berhalangan'])->assertSessionHasNoErrors();
    expect($change->refresh()->status)->toBe('rejected')->and($session->refresh()->starts_at->eq($starts))->toBeTrue();
    $notices = Notification::where('course_session_id', $session->id)->where('type', 'schedule_rejected')->get();
    expect($notices->pluck('channel')->sort()->values()->all())->toBe(['email', 'whatsapp']);
    foreach ($notices as $notice) {
        expect($notice->message_encrypted)->toContain($order->order_number, $order->item_name, 'Tutor berhalangan');
    }
    $this->get('/cek-pesanan')->assertInertia(fn (Assert $page) => $page
        ->where('order.sessions', fn ($sessions) => $sessions->firstWhere('id', $session->id)['changes'][0]['reason'] === 'Tutor berhalangan'));
    $this->post($url, $input)->assertSessionHasNoErrors();
    $pending = ScheduleChange::latest('id')->firstOrFail();
    $this->travelTo($starts);
    $this->post(route('admin.change', $pending), ['decision' => 'approved'])->assertSessionHasErrors('session');
});

test('schedule decision delivers both channels and retries only the failed channel', function () {
    config([
        'mail.default' => 'smtp', 'mail.mailers.smtp' => ['transport' => 'array', 'username' => 'test', 'password' => 'test'],
        'services.study.enabled' => true, 'services.study.fonnte' => 'test',
    ]);
    Mail::purge('smtp');
    Http::fake(['api.fonnte.com/*' => Http::sequence()->push(['status' => false])->push(['status' => true])]);
    $change = ScheduleChange::where('status', 'pending')->firstOrFail();
    $order = $change->order;
    $order->update(['is_demo' => false, 'delivery_enabled' => true]);
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $decision = route('admin.change', $change);
    $this->post($decision, ['decision' => 'approved'])->assertSessionHasNoErrors();
    $this->post($decision, ['decision' => 'approved'])->assertSessionHasErrors('status');
    $messages = Notification::where('type', 'schedule_changed')->get();
    expect($messages)->toHaveCount(2);
    foreach ($messages as $message) {
        (new SendStudyMessage($message->id))->handle();
    }
    $failed = Notification::where('type', 'schedule_changed')->where('status', 'failed')->sole();
    $this->post(route('admin.retry', $failed))->assertSessionHasNoErrors();
    foreach ($messages as $message) {
        (new SendStudyMessage($message->id))->handle();
    }
    $email = Mail::mailer('smtp')->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
    expect($email->getTextBody())->toContain($order->order_number, $order->item_name, 'Jadwal semula', 'Jadwal baru')
        ->and($failed->refresh()->status)->toBe('sent');
    Http::assertSentCount(2);
});
