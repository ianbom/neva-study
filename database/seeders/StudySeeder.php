<?php

namespace Database\Seeders;

use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\DigitalProduct;
use App\Models\DriveInvitation;
use App\Models\File;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Refund;
use App\Models\ScheduleChange;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class StudySeeder extends Seeder
{
    private function photo(string $name): File
    {
        return File::store(new UploadedFile(public_path("coursiva/$name.jpg"), "$name.jpg", test: true), 'public');
    }

    private function proof(string $text, int $i): File
    {
        $path = "study-demo/local-$i.png";
        $img = imagecreatetruecolor(640, 320);
        if (! $img) {
            throw new \RuntimeException('GD tidak tersedia.');
        }
        $bg = 0x4B146C;
        $gold = 0xE5B135;
        $white = 0xFFFFFF;
        imagefill($img, 0, 0, $bg);
        imagefilledrectangle($img, 0, 280, 640, 320, $gold);
        imagestring($img, 5, 40, 75, 'NAVA STUDY   /   CONTOH', $gold);
        imagestring($img, 5, 40, 145, $text, $white);
        imagestring($img, 4, 40, 210, 'BUKAN BUKTI TRANSFER ASLI', $white);
        ob_start();
        imagepng($img);
        $bytes = (string) ob_get_clean();
        if (! Storage::disk('local')->put($path, $bytes)) {
            throw new \RuntimeException('Gagal menyimpan gambar contoh.');
        }

        return File::create([
            'disk' => 'local',
            'path' => $path,
            'original_name' => basename($path),
            'mime_type' => 'image/png',
            'extension' => 'png',
            'size_bytes' => strlen($bytes),
        ]);
    }

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }
        DB::transaction(function (): void {
            $today = now('Asia/Jakarta')->startOfDay();
            $lessons = [
                ['Statistika Bisnis', 'data-ai'],
                ['Manajemen Keuangan', 'practical-sql'],
                ['Akuntansi Biaya', 'ai-workflows'],
                ['Manajemen Kuantitatif', 'design'],
                ['Analisis Laporan Keuangan', 'development'],
                ['Ekonomi Mikro', 'product-discovery-101'],
                ['Ekonomi Makro', 'workshop'],
                ['Manajemen Strategi', 'growth-marketing-lab'],
                ['Bisnis Internasional', 'hired'],
                ['Manajemen Pemasaran', 'marketing'],
                ['Manajemen Operasi', 'team'],
                ['Akuntansi Dasar', 'plan'],
            ];
            $teachers = [
                ['Ayu Prameswari', 'aiko'],
                ['Bayu Setiawan', 'lucas'],
                ['Dian Puspita', 'priya'],
                ['Farhan Hakim', 'mentor-presentation'],
                ['Indah Susanti', 'asha'],
                ['Ratna Utami', 'mei'],
                ['Yusuf Firmansyah', 'daniel'],
                ['Dewi Anggraeni', 'nadia'],
                ['Ilham Akbar', 'marcus'],
                ['Adit Kurniawan', 'mentor-project'],
            ];
            if (Order::where('is_demo', true)->exists()) {
                $legacy = File::where('disk', 'public')->where('path', 'like', 'study-demo/public-%.png')->pluck('id', 'path');
                foreach ($lessons as $i => [$name, $photo]) {
                    $id = $legacy->get("study-demo/public-$i.png");
                    if (! $id) {
                        continue;
                    }
                    $subject = Subject::where('name', $name)->where('image_file_id', $id)->first();
                    $subject?->update(['image_file_id' => $this->photo($photo)->id]);
                }
                foreach ($teachers as $i => [, $photo]) {
                    $id = $legacy->get("study-demo/public-$i.png");
                    if (! $id) {
                        continue;
                    }
                    $mentor = User::where('email', "mentor$i@nava.test")->where('role', 'mentor')->where('photo_file_id', $id)->first();
                    if ($mentor) {
                        $mentor->photo_file_id = $this->photo($photo)->id;
                        $mentor->save();
                    }
                }

                return;
            }
            $mentors = $subjects = $courses = $products = $banks = [];
            foreach ($lessons as $i => [$name, $photo]) {
                $image = $this->photo($photo);
                $subject = $subjects[] = Subject::create([
                    'name' => $name,
                    'description' => 'Latihan dan pembahasan soal '.$name,
                    'image_file_id' => $image->id,
                    'is_active' => $i !== 11,
                ]);
                $products[] = DigitalProduct::create([
                    'name' => ($i % 2 ? 'Modul ' : 'Video ').$name,
                    'subject_id' => $subject->id,
                    'type' => $i % 2 ? 'pdf' : 'video',
                    'description' => 'Materi belajar mandiri '.$name,
                    'image_file_id' => $image->id,
                    'price' => 45000 + $i * 5000,
                    'drive_url' => 'https://drive.google.com/drive/folders/neva-study-demo-'.$i,
                    'is_active' => $i !== 11,
                ]);
            }
            foreach ($teachers as $i => [$name, $photo]) {
                $mentors[] = User::factory()->create([
                    'name' => $name,
                    'email' => "mentor$i@nava.test",
                    'phone' => '08000000'.(2000 + $i),
                    'role' => 'mentor',
                    'is_active' => true,
                    'photo_file_id' => $this->photo($photo)->id,
                    'password' => bin2hex(random_bytes(16)),
                ]);
            }
            foreach (['BCA', 'BNI', 'Mandiri', 'BRI', 'BSI'] as $i => $name) {
                $banks[] = BankAccount::create([
                    'bank_name' => $name,
                    'account_number' => '000000000'.($i + 1),
                    'account_holder' => 'NAVA Study (Contoh)',
                    'is_active' => $i !== 4,
                ]);
            }
            for ($i = 0; $i < 24; $i++) {
                $a = $i % 12;
                $c = $courses[] = CoursePackage::create([
                    'name' => 'Paket '.$subjects[$a]->name.($i < 12 ? ' A' : ' B'),
                    'description' => 'Empat pertemuan tatap muka di Surabaya.',
                    'subject_id' => $subjects[$a]->id,
                    'base_price' => 900000 + $a * 50000,
                    'included_students' => 9,
                    'extra_student_price' => 100000,
                    'is_active' => $a !== 11,
                ]);
                for ($j = 0; $j < 4; $j++) {
                    $start = $today->addDays($i === 0 ? $j : ($i < 5 ? -$i * 5 + $j : $i + $j))->setHour(9 + 3 * intdiv($i, 10))->utc();
                    $c->sessions()->create([
                        'title' => 'Pertemuan '.($j + 1),
                        'session_number' => $j + 1,
                        'starts_at' => $start,
                        'ends_at' => $start->addMinutes(90),
                        'mentor_id' => $mentors[$i % 10]->id,
                        'notes' => 'Ruang '.($a + 1).' Surabaya',
                    ]);
                }
            }
            $first = [
                'Anisa',
                'Bagas',
                'Citra',
                'Dimas',
                'Eka',
                'Fajar',
                'Gita',
                'Haris',
                'Intan',
                'Jihan',
                'Kevin',
                'Laras',
                'Maya',
                'Nadia',
                'Oscar',
                'Putra',
                'Rani',
                'Salsa',
                'Teguh',
                'Wahyu',
            ];
            for ($i = 0; $i < 80; $i++) {
                $isCourse = $i < 32;
                $item = $isCourse ? $courses[$i < 16 ? $i : ($i < 20 ? 16 + ($i - 16) : ($i - 20) % 10)] : $products[($i - 32) % 11];
                $status = match (true) {
                    $i < 16 => 'paid',$i < 21 => 'pending',$i < 24 => 'refund_pending',$i < 29 => 'refunded',$i < 32 => 'rejected',$i < 62 => 'paid',$i % 3 === 0 => 'rejected',default => 'pending'
                };
                $num = 'ORD-'.(7100 + $i);
                $who = $i % 40;
                $name = $first[$who % 20].($who < 20 ? ($who === 0 ? ' Putri' : ' Pratama') : ' Lestari');
                $time = $today->startOfMonth()->subMonths(intdiv($i, 7))->addDays(min($today->day - 1, $i % 7))->addHours(8)->utc()->min(now()->subHours(6));
                if ($i >= 1 && $i <= 4) {
                    $time = $today->subDays(30)->utc();
                }
                $count = $isCourse ? 9 + $i % 4 : null;
                $price = $item instanceof CoursePackage ? $item->base_price : $item->price;
                $total = $isCourse ? Order::total($price, (int) $count, 9, 100000) : $price;
                $proof = $this->proof("$num / Rp".number_format($total, 0, ',', '.'), $i);
                $o = new Order([
                    'order_number' => $num,
                    'is_demo' => true,
                    'bank_account_id' => $banks[$i % 4]->id,
                    'course_package_id' => $isCourse ? $item->id : null,
                    'digital_product_id' => $isCourse ? null : $item->id,
                    'customer_name' => $name,
                    'customer_email' => "pelajar$who@example.test",
                    'customer_whatsapp' => $isCourse ? '08000000'.(1000 + $who) : null,
                    'item_name' => $item->name,
                    'student_count' => $count,
                    'base_price' => $price,
                    'included_students' => $isCourse ? 9 : null,
                    'extra_student_price' => $isCourse ? 100000 : null,
                    'total_price' => $total,
                    'payment_proof_file_id' => $proof->id,
                    'payment_submitted_at' => $time,
                    'status' => $status,
                    'reviewed_at' => $status === 'pending' ? null : $time->addHour(),
                    'rejection_reason' => $status === 'rejected' ? 'Mutasi tidak sesuai' : null,
                ]);
                $o->created_at = $time;
                $o->save();
                if ($status === 'refunded') {
                    Refund::create([
                        'order_id' => $o->id,
                        'amount' => $total,
                        'reason' => 'Transfer kedua terkonfirmasi',
                        'refund_proof_file_id' => $this->proof("Refund $num / Rp$total", 100 + $i)->id,
                        'refunded_at' => $time->addHours(3),
                    ]);
                }
                if ($i >= 32 && $i < 42) {
                    DriveInvitation::create([
                        'order_id' => $o->id,
                        'invited_email' => $o->customer_email,
                        'invited_at' => $time->addHours(2),
                    ]);
                }
                if ($status === 'paid') {
                    foreach ($isCourse ? ['email', 'whatsapp'] : ['email'] as $channel) {
                        Notification::record($o, 'payment_approved', 'Contoh kuitansi '.$num.' · Rp'.$total, $channel);
                        $failed = $i % 7 === 0 && $channel === 'email';
                        Notification::where('order_id', $o->id)->where('channel', $channel)->update([
                            'scheduled_at' => $o->reviewed_at,
                            'status' => $failed ? 'failed' : 'sent',
                            'attempts' => 1,
                            'sent_at' => $failed ? null : $o->reviewed_at,
                            'provider' => 'Contoh',
                            'error_message' => $failed ? 'Simulasi waktu tunggu habis' : null,
                        ]);
                    }
                    if ($item instanceof CoursePackage) {
                        foreach ($item->sessions as $s) {
                            Notification::remind($o, $s);
                        }
                        if ($i < 12) {
                            $s = $item->sessions->firstOrFail();
                            $decision = $i < 3 ? 'approved' : ($i < 5 ? 'rejected' : ($i === 5 ? 'cancelled' : 'pending'));
                            $approved = $decision === 'approved';
                            $change = new ScheduleChange([
                                'course_session_id' => $s->id,
                                'order_id' => $o->id,
                                'old_mentor_id' => $s->mentor_id,
                                'new_mentor_id' => $s->mentor_id,
                                'old_starts_at' => $s->starts_at->subHours($approved ? 2 : 0),
                                'old_ends_at' => $s->ends_at->subHours($approved ? 2 : 0),
                                'new_starts_at' => $s->starts_at->addHours($approved ? 0 : 2),
                                'new_ends_at' => $s->ends_at->addHours($approved ? 0 : 2),
                                'reason' => 'Penyesuaian agenda kampus',
                                'initiated_by_admin' => $i === 1,
                                'status' => $decision,
                                'reviewed_at' => $decision === 'pending' ? null : $time->addHours(4),
                                'admin_notes' => $decision === 'rejected' ? 'Ruang tidak tersedia' : null,
                            ]);
                            $change->created_at = $time->addHours(2);
                            $change->save();
                        }
                    }
                }
            }
        });
    }
}
