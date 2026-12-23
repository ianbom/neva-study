<?php

use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\File;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

test('guests see only available packages and their public details in chronological order', function () {
    $now = Carbon::parse('2026-12-23 10:00:00', 'UTC');
    $this->travelTo($now);
    $mentor = User::factory()->create(['name' => 'Ayu Putri']);
    $inactive = Subject::create(['name' => 'Fisika', 'is_active' => false]);
    $bank = BankAccount::create([
        'bank_name' => 'Bank Demo',
        'account_number' => '123',
        'account_holder' => 'Neva Study',
        'is_active' => true,
    ]);
    $file = fn (string $disk) => File::create([
        'disk' => $disk,
        'path' => $disk === 'public' ? 'catalog/cover.jpg' : 'proofs/private.jpg',
        'original_name' => 'cover.jpg',
        'mime_type' => 'image/jpeg',
        'size_bytes' => 1,
    ]);
    $cover = $file('public');
    $proof = $file('local');
    $active = Subject::create(['name' => 'Matematika', 'is_active' => true, 'image_file_id' => $cover->id]);
    $private = Subject::create(['name' => 'Biologi', 'is_active' => true, 'image_file_id' => $proof->id]);

    $package = function (string $name, array $starts, array $overrides = []) use ($now, $mentor, $active): CoursePackage {
        $package = CoursePackage::create($overrides + [
            'name' => $name,
            'subject_id' => $active->id,
            'description' => 'Belajar aljabar.',
            'is_active' => true,
            'base_price' => 900000,
            'included_students' => 9,
            'extra_student_price' => 100000,
        ]);

        foreach ($starts as $index => $hours) {
            $startsAt = $now->copy()->addHours($hours);
            $package->sessions()->create([
                'session_number' => $index + 1,
                'mentor_id' => $mentor->id,
                'starts_at' => $startsAt,
                'ends_at' => $startsAt->copy()->addHour(),
                'notes' => 'Ruang privat',
            ]);
        }

        return $package;
    };

    $later = $package('Paket kedua', [6], ['subject_id' => $private->id]);
    $pending = $package('Paket pertama', [4, 1]);
    $sold = $package('Lunas', [2]);
    $package('Paket nonaktif', [1], ['is_active' => false]);
    $package('Mapel nonaktif', [1], ['subject_id' => $inactive->id]);
    $package('Belum ada sesi', []);
    $package('Sudah mulai', [-1, 1]);
    $package('Mulai sekarang', [0, 1]);

    foreach (['pending' => $pending, 'paid' => $sold] as $status => $orderedPackage) {
        $orderedPackage->orders()->create([
            'order_number' => 'ORDER-'.$status,
            'bank_account_id' => $bank->id,
            'customer_name' => 'Pelajar Demo',
            'customer_email' => 'private@example.test',
            'customer_whatsapp' => '081234567890',
            'item_name' => $orderedPackage->name,
            'student_count' => 9,
            'base_price' => 900000,
            'included_students' => 9,
            'extra_student_price' => 100000,
            'total_price' => 900000,
            'payment_proof_file_id' => $proof->id,
            'payment_submitted_at' => $now,
            'status' => $status,
        ]);
    }

    $firstSessions = $pending->sessions()->orderBy('starts_at')->pluck('id');

    $this->withoutVite()->get(route('courses'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('courses')
            ->has('courses', 2)
            ->where('courses.0', [
                'id' => $pending->id,
                'name' => 'Paket pertama',
                'description' => 'Belajar aljabar.',
                'subject' => ['id' => $active->id, 'name' => 'Matematika', 'imageUrl' => asset('storage/catalog/cover.jpg')],
                'basePrice' => 900000,
                'includedStudents' => 9,
                'extraStudentPrice' => 100000,
                'sessions' => [
                    ['id' => $firstSessions[0], 'mentor' => 'Ayu Putri', 'startsAt' => '2026-12-23T11:00:00+00:00', 'endsAt' => '2026-12-23T12:00:00+00:00'],
                    ['id' => $firstSessions[1], 'mentor' => 'Ayu Putri', 'startsAt' => '2026-12-23T14:00:00+00:00', 'endsAt' => '2026-12-23T15:00:00+00:00'],
                ],
            ])
            ->where('courses.1.id', $later->id)
            ->where('courses.1.subject.imageUrl', null));
});

test('the public catalog accepts an empty result', function () {
    $this->withoutVite()->get(route('courses'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('courses')->has('courses', 0));
});
