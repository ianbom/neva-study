<?php

use App\Jobs\SendStudyMessage;
use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\CourseSession;
use App\Models\DriveInvitation;
use App\Models\Notification;
use App\Models\Order;
use App\Models\ScheduleChange;
use App\Models\Subject;
use App\Models\User;
use App\Services\ScheduleService;
use Database\Seeders\StudySeeder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->actingAs($this->admin);
});

function studyFixtures(): void
{
    Storage::fake('local');
    Storage::fake('public');
    test()->seed(StudySeeder::class);
}

test('admin guard protects staff operations and revokes inactive sessions', function () {
    $this->delete(route('profile.destroy'), ['password' => 'password'])->assertForbidden();
    $mentor = User::factory()->create();
    $this->actingAs($mentor)->get('/dashboard')->assertForbidden();
    $this->post('/admin/catalog/mentor', [])->assertForbidden();
    $mentor->is_active = false;
    $mentor->save();
    $this->get('/dashboard')->assertRedirect(route('login'));
    $this->post('/login', ['email' => $mentor->email, 'password' => 'password'])->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('one admin only', function () {
    User::factory()->create(['role' => 'admin']);
})->throws(UniqueConstraintViolationException::class);

test('prices include additional participants', function ($n, $total) {
    expect(Order::total(900000, $n, 9, 100000))->toBe($total);
})->with([[1, 900000], [9, 900000], [10, 1000000], [12, 1200000]]);

test('zero participants are invalid', fn () => Order::total(900000, 0, 9, 100000))->throws(InvalidArgumentException::class);

test('seeded dashboard serves all sections with bounded results and no secrets', function () {
    studyFixtures();
    $this->seed(StudySeeder::class);
    expect(Order::count())->toBe(80)->and(CourseSession::count())->toBe(96)->and(Notification::count())->toBeGreaterThanOrEqual(100);
    $this->get('/dashboard')->assertInertia(fn (Assert $p) => $p->has('admin.overview.monthly', 12)->has('admin.overview.traffic', 5)->has('admin.overview.orders', 6));
    foreach ([
        'mata-pelajaran',
        'mentor',
        'rekening-bank',
        'paket-belajar',
        'jadwal-belajar',
        'perubahan-jadwal',
        'produk-digital',
        'akses-drive',
        'pesanan',
        'verifikasi-pembayaran',
        'refund',
        'pelajar',
        'notifikasi',
    ] as $page) {
        $this->get('/dashboard?page='.$page)->assertOk()->assertInertia(fn (Assert $p) => $p->where('admin.total', fn ($count) => $count > 0));
    }
    $this->get('/dashboard?page=pelajar&p=2')->assertInertia(fn (Assert $p) => $p->where('admin.total', 40)->has('admin.students', 10));
    $this->get('/dashboard?page=produk-digital&q=pdf&sort=Harga&dir=desc')->assertInertia(fn (Assert $p) => $p->where('admin.total', 6));
    $o = Order::first();
    $this->get('/dashboard?page=pesanan&id='.$o->order_number)->assertOk()->assertDontSee($o->access_code_encrypted);
    $url = route('admin.file', $o->payment_proof_file_id);
    $this->get($url)->assertOk();
    $this->actingAs(User::where('role', 'mentor')->first())->get($url)->assertForbidden();
});

test('master records, uploads, package conflicts and adjacent sessions', function () {
    Storage::fake('public');
    $url = '/admin/catalog/mata-pelajaran';
    $this->post($url, [
        'name' => 'Ekonomi',
        'active' => 1,
        'image' => UploadedFile::fake()->createWithContent('image.png', 'bad'),
    ])->assertSessionHasErrors('image');
    $this->post($url, [
        'name' => 'Ekonomi',
        'active' => 1,
        'image' => UploadedFile::fake()->image('cover.jpg')->size(5121),
    ])->assertSessionHasErrors('image');
    $this->post($url, ['name' => 'Ekonomi', 'active' => 1, 'image' => UploadedFile::fake()->image('cover.jpg')])->assertSessionHasNoErrors();
    $s = Subject::firstOrFail();
    Storage::disk('public')->assertExists($s->imageFile->path);
    $this->post('/admin/catalog/mentor', [
        'name' => 'Tutor',
        'active' => 1,
        'email' => 'tutor@example.test',
        'phone' => '08123456789',
        'password' => 'KataSand1!123',
        'password_confirmation' => 'KataSand1!123',
        'role' => 'admin',
    ])->assertSessionHasNoErrors();
    $m = User::where('email', 'tutor@example.test')->firstOrFail();
    expect($m->role)->toBe('mentor');
    $slot = ['mentor' => $m->id, 'date' => '2030-01-02', 'start' => '09:00', 'end' => '11:00', 'title' => 'Kelas'];
    $pack = ['name' => 'Kelas', 'active' => 1, 'subject' => $s->id, 'price' => 900000, 'included' => 9, 'extra' => 100000];
    $url = '/admin/catalog/paket-belajar';
    $this->post($url, $pack + ['sessions' => [$slot], 'image' => UploadedFile::fake()->image('paket.jpg'), 'remove' => '1'])
        ->assertSessionHasErrors(['image', 'remove']);
    $this->post($url, $pack + ['sessions' => [$slot, $slot]])->assertSessionHasErrors('start');
    expect(CoursePackage::count())->toBe(0);
    $this->post($url, $pack + ['sessions' => [$slot, ['start' => '11:00', 'end' => '12:00'] + $slot]])->assertSessionHasNoErrors();
    expect(CourseSession::count())->toBe(2);
    $this->get('/dashboard?page=paket-belajar')
        ->assertInertia(fn (Assert $page) => $page->where('admin.courses.0.image', $s->imageFile->url()));
    $this->post('/admin/catalog/produk-digital', ['drive' => 'https://drive.google.com.attacker.invalid/file', 'format' => 'PDF'] + $pack)->assertSessionHasErrors('drive');
});

test('only an active admin can edit catalog records and sold sessions are protected', function () {
    studyFixtures();
    $this->post(route('admin.catalog', ['kind' => 'mentor', 'id' => $this->admin->id]), ['name' => 'Fake', 'email' => 'fake@example.test', 'active' => 1, 'phone' => '08123456789'])->assertForbidden();
    $package = CoursePackage::firstOrFail();
    $form = ['name' => 'Revisi', 'subject' => $package->subject_id, 'price' => 1200000, 'included' => 10, 'extra' => 90000, 'active' => 1];
    $url = route('admin.catalog', ['kind' => 'paket-belajar', 'id' => $package->id]);
    $this->post($url, $form + ['sessions' => [[
        'title' => 'Paksa',
        'mentor' => $package->sessions->first()->mentor_id,
        'date' => '2030-01-01',
        'start' => '12:00',
        'end' => '13:00',
    ]]])->assertSessionHasErrors('sessions');
    $this->post($url, $form)->assertSessionHasNoErrors();
    expect($package->fresh()->base_price)->toBe(1200000)->and($package->paidOrder->total_price)->toBe(900000)->and($package->sessions()->count())->toBe(4);
    $this->get('/dashboard?page=pesanan&id=ORD-7100')->assertInertia(fn (Assert $p) => $p->where('admin.orders.0.priceChanged', true));
});

test('manual approval, distinct second transfer, private full refund and invitation can only run once', function () {
    studyFixtures();
    $b = BankAccount::first();
    $this->post('/admin/catalog/rekening-bank/'.$b->id, ['name' => 'Changed', 'active' => 1, 'number' => $b->account_number, 'holder' => $b->account_holder])->assertSessionHasErrors('number');
    $approve = ['confirmed' => 1, 'decision' => 'approve'];
    $url = '/admin/orders/ORD-7116/review';
    $this->post($url, ['decision' => 'approve'])->assertSessionHasErrors('confirmed');
    $this->post($url, $approve)->assertSessionHasNoErrors();
    $this->post($url, $approve)->assertSessionHasErrors('status');
    $o = Order::where('order_number', 'ORD-7116')->firstOrFail();
    expect($o->status)->toBe('paid')->and(hash('sha256', $o->access_code_encrypted))->toBe($o->access_code_hash)->and(Notification::where('order_id', $o->id)->count())->toBe(6);
    $this->post('/admin/orders/ORD-7117/review', ['decision' => 'reject', 'reason' => 'Bukti salah'])->assertSessionHasNoErrors();
    $this->assertDatabaseHas('orders', ['order_number' => 'ORD-7117', 'status' => 'rejected']);
    $url = '/admin/orders/ORD-7120/';
    $this->post($url.'review', $approve)->assertSessionHasErrors('decision');
    $this->post($url.'review', ['decision' => 'duplicate', 'confirmed' => 1])->assertSessionHasNoErrors();
    $form = ['time' => now('Asia/Jakarta')->format('Y-m-d\TH:i'), 'reason' => 'Ganda', 'amount' => 900000];
    $this->post($url.'refund', $form)->assertSessionHasErrors('image');
    $form['image'] = UploadedFile::fake()->image('refund.png');
    $this->post($url.'refund', $form)->assertSessionHasNoErrors();
    $this->post($url.'refund', $form)->assertSessionHasErrors('status');
    expect(Storage::disk('local')->allFiles())->toHaveCount(86);
    $this->post('/admin/orders/ORD-7142/invite')->assertSessionHasNoErrors();
    $this->post('/admin/orders/ORD-7142/invite')->assertSessionHasErrors('order');
    expect(DriveInvitation::count())->toBe(11);
});

test('approval, rejection and admin rescheduling replace reminders without stale requests', function () {
    studyFixtures();
    [$a,$b,$c] = ScheduleChange::where('status', 'pending')->take(3)->get();
    $this->post(route('admin.change', $a), ['decision' => 'approved'])->assertSessionHasNoErrors();
    $this->post(route('admin.change', $b), ['decision' => 'rejected', 'note' => 'Bentrok'])->assertSessionHasNoErrors();
    expect($a->courseSession->starts_at->eq($a->new_starts_at))->toBeTrue()->and($b->fresh()->status)->toBe('rejected');
    $s = $c->courseSession;
    $v = [
        'mentor' => $s->mentor_id,
        'date' => $s->starts_at->setTimezone('Asia/Jakarta')->toDateString(),
        'title' => 'Belajar',
        'start' => '18:00',
        'end' => '19:00',
        'reason' => 'Mentor berhalangan',
        'original' => ScheduleService::revision($s),
    ];
    $this->post(route('admin.session', $s), $v)->assertSessionHasNoErrors();
    $this->post(route('admin.session', $s), $v)->assertSessionHasErrors('session');
    expect($c->fresh()->status)->toBe('cancelled')->and(Notification::where('course_session_id', $s->id)->where('type', 'schedule_reminder')->where('status', 'pending')->count())->toBe(1);
});

test('delivery is opt in, skips demo orders and only retries failed messages', function () {
    studyFixtures();
    Http::fake(['api.fonnte.com/*' => Http::response(['status' => true, 'id' => ['ABC']])]);
    Mail::fake();
    $n = Notification::where('status', 'failed')->first();
    $this->post(route('admin.retry', $n))->assertSessionHasNoErrors();
    $this->post(route('admin.retry', $n))->assertSessionHasErrors('status');
    $n->update(['channel' => 'whatsapp', 'recipient' => '08000000000']);
    $job = new SendStudyMessage($n->id);
    config(['services.study.enabled' => true, 'services.study.fonnte' => 'fake']);
    $job->handle();
    Http::assertNothingSent();
    $n->order->update(['is_demo' => false]);
    config(['services.study.enabled' => false]);
    $job->handle();
    Http::assertNothingSent();
    config(['services.study.enabled' => true]);
    $job->handle();
    $job->handle();
    Http::assertSentCount(1);
    expect($n->fresh()->status)->toBe('sent');
});

test('reminders respect WIB across midnight, immediate delivery and elapsed sessions', function () {
    $this->travelTo(now('Asia/Jakarta')->startOfDay()->setHour(22)->utc());
    studyFixtures();
    $o = Order::firstOrFail();
    $session = $o->coursePackage->sessions->first();
    foreach ([9, 8, 5, 0] as $hours) {
        $session->starts_at = now()->addHours($hours);
        Notification::remind($o, $session, 100 + $hours);
        $n = Notification::where('deduplication_key', 'like', '%:'.(100 + $hours))->first();
        if (! $hours) {
            expect($n)->toBeNull();

            continue;
        }
        expect($n->scheduled_at->eq(now()->addHours($hours === 9 ? 1 : 0)))->toBeTrue();
    }
});

test('smtp accepts one email for a live order without a real network connection', function () {
    studyFixtures();
    $n = Notification::where('status', 'failed')->firstOrFail();
    $n->order->update(['is_demo' => false]);
    $n->update(['status' => 'pending', 'scheduled_at' => now()]);
    config([
        'mail.default' => 'smtp',
        'mail.mailers.smtp' => ['transport' => 'array', 'username' => 'test', 'password' => 'test'],
        'services.study.enabled' => true,
    ]);
    Mail::purge('smtp');
    $job = new SendStudyMessage($n->id);
    $job->handle();
    $job->handle();
    expect($n->fresh()->status)->toBe('sent')->and(Mail::mailer('smtp')->getSymfonyTransport()->messages())->toHaveCount(1);
});
