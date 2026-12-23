<?php

namespace App\Services;

use App\Models\CoursePackage;
use App\Models\CourseSession;
use App\Models\Notification;
use App\Models\Order;
use App\Models\ScheduleChange;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleService
{
    public function propose(Order $order, CourseSession $session, string $revision, string $date, string $start, string $reason): void
    {
        DB::transaction(function () use ($order, $session, $revision, $date, $start, $reason): void {
            CoursePackage::lockForUpdate()->findOrFail($session->course_package_id);
            $current = CourseSession::lockForUpdate()->findOrFail($session->id);
            $payment = Order::lockForUpdate()->findOrFail($order->id);
            abort_unless($payment->status === 'paid' && $payment->course_package_id === $current->course_package_id, 404);

            if ($revision !== self::revision($current)
                || $current->starts_at->lte(now())
                || ScheduleChange::where('course_session_id', $current->id)->where('status', 'pending')->lockForUpdate()->first()) {
                throw ValidationException::withMessages(['session' => 'Sesi sudah berubah, dimulai, atau masih menunggu keputusan. Muat ulang jadwal.']);
            }

            $starts = CarbonImmutable::parse($date.' '.$start, 'Asia/Jakarta')->utc();
            if ($starts->lte(now()) || $starts->eq($current->starts_at)) {
                throw ValidationException::withMessages(['start' => 'Pilih jadwal berbeda yang masih akan datang.']);
            }

            ScheduleChange::create([
                'course_session_id' => $current->id,
                'order_id' => $payment->id,
                'old_starts_at' => $current->starts_at,
                'old_ends_at' => $current->ends_at,
                'old_mentor_id' => $current->mentor_id,
                'new_starts_at' => $starts,
                'new_ends_at' => $starts->addSeconds($current->ends_at->getTimestamp() - $current->starts_at->getTimestamp()),
                'new_mentor_id' => $current->mentor_id,
                'reason' => $reason,
                'initiated_by_admin' => false,
                'status' => 'pending',
            ]);
        }, 3);
    }

    /** @param array<string,mixed> $data */
    public function update(CourseSession $session, array $data): void
    {
        DB::transaction(fn () => self::change($session, self::attributes($data), $data['reason'], version: $data['original']), 3);
    }

    public function decide(ScheduleChange $change, string $decision, ?string $note): void
    {
        DB::transaction(function () use ($decision, $note, $change): void {
            $original = $change->courseSession;
            if ($original) {
                CoursePackage::lockForUpdate()->findOrFail($original->course_package_id);
            }
            $proposal = ScheduleChange::lockForUpdate()->findOrFail($change->id);
            $session = $proposal->courseSession;
            $order = $proposal->order;
            if (! $session || ! $order || $order->status !== 'paid' || $order->course_package_id !== $session->course_package_id || $proposal->status !== 'pending') {
                throw ValidationException::withMessages(['status' => 'Pengajuan ini sudah diproses atau tidak sesuai dengan pesanan lunas. Muat ulang daftar.']);
            }
            if ($decision === 'rejected') {
                if (blank($note)) {
                    throw ValidationException::withMessages(['note' => 'Tuliskan alasan penolakan perubahan jadwal.']);
                }
                $proposal->update(['status' => 'rejected', 'reviewed_at' => now(), 'admin_notes' => $note]);
                self::notify($order, $session, $proposal);
            } else {
                self::change($session, [
                    'mentor_id' => $proposal->new_mentor_id,
                    'starts_at' => $proposal->new_starts_at,
                    'ends_at' => $proposal->new_ends_at,
                ], $proposal->reason, $proposal, note: $note);
            }
        }, 3);
    }

    /** @param array<string,mixed> $row
     * @return array<string,mixed> */
    private static function attributes(array $row): array
    {
        return [
            'mentor_id' => (int) $row['mentor'],
            'title' => $row['title'],
            'notes' => $row['notes'] ?? null,
            'starts_at' => CarbonImmutable::parse($row['date'].' '.$row['start'], 'Asia/Jakarta')->utc(),
            'ends_at' => CarbonImmutable::parse($row['date'].' '.$row['end'], 'Asia/Jakarta')->utc(),
        ];
    }

    /** @param list<int> $ids */
    private static function lockMentors(array $ids): void
    {
        $users = User::whereIn('id', $ids)->where('role', 'mentor')->orderBy('id')->lockForUpdate()->get();
        if ($users->count() !== count(array_unique($ids))) {
            throw ValidationException::withMessages(['mentor' => 'Mentor tidak ditemukan.']);
        }
    }

    private static function check(CourseSession $session): void
    {
        if (! User::whereKey($session->mentor_id)->where('is_active', true)->exists()) {
            throw ValidationException::withMessages(['mentor' => 'Pilih mentor aktif.']);
        }
        if ($session->ends_at->lte($session->starts_at)) {
            throw ValidationException::withMessages(['end' => 'Jam selesai harus setelah jam mulai.']);
        }
        $conflict = CourseSession::where('mentor_id', $session->mentor_id)
            ->when($session->exists, fn ($q) => $q->whereKeyNot($session->id))
            ->where('starts_at', '<', $session->ends_at)
            ->where('ends_at', '>', $session->starts_at)
            ->lockForUpdate()->first();
        if ($conflict) {
            $time = $conflict->starts_at->setTimezone('Asia/Jakarta')->format('d-m-Y H:i');
            throw ValidationException::withMessages(['start' => "Jadwal mentor bentrok dengan pertemuan pada $time WIB. Pilih jam atau mentor lain."]);
        }
    }

    /** @param list<array<string,mixed>>|null $rows */
    public static function replace(CoursePackage $package, ?array $rows): void
    {
        if ($package->paidOrder()->lockForUpdate()->first()) {
            if ($rows !== null) {
                throw ValidationException::withMessages(['sessions' => 'Paket sudah lunas. Gunakan Jadwal Belajar.']);
            }

            return;
        }
        if (! $rows) {
            throw ValidationException::withMessages(['sessions' => 'Tambahkan minimal satu sesi.']);
        }
        self::lockMentors(array_map('intval', array_column($rows, 'mentor')));
        $package->sessions()->delete();
        foreach ($rows as $index => $row) {
            $s = $package->sessions()->make(['session_number' => $index + 1, ...self::attributes($row)]);
            self::check($s);
            $s->save();
        }
    }

    public static function revision(CourseSession $s): string
    {
        return hash('sha256', json_encode($s->only(['id', 'title', 'notes', 'mentor_id', 'starts_at', 'ends_at', 'updated_at']), JSON_THROW_ON_ERROR));
    }

    /** @param array<string,mixed> $next */
    private static function change(CourseSession $original, array $next, string $reason, ?ScheduleChange $proposal = null, ?string $version = null, ?string $note = null): void
    {
        $package = CoursePackage::lockForUpdate()->findOrFail($original->course_package_id);
        self::lockMentors([$original->mentor_id, $next['mentor_id']]);
        $s = CourseSession::lockForUpdate()->findOrFail($original->id);
        $order = $package->paidOrder()->lockForUpdate()->first();
        if ($proposal) {
            $proposal->refresh();
            if ($proposal->status !== 'pending' || $proposal->order_id !== $order?->id || $proposal->old_mentor_id !== $s->mentor_id || ! $proposal->old_starts_at->eq($s->starts_at) || ! $proposal->old_ends_at->eq($s->ends_at) || $s->starts_at->lte(now()) || $proposal->new_starts_at->lte(now())) {
                throw ValidationException::withMessages(['session' => 'Pengajuan sudah kedaluwarsa.']);
            }
        } elseif ($version !== self::revision($s)) {
            throw ValidationException::withMessages(['session' => 'Jadwal sudah berubah. Muat ulang.']);
        }
        $before = ['old_starts_at' => $s->starts_at, 'old_ends_at' => $s->ends_at, 'old_mentor_id' => $s->mentor_id];
        $s->fill($next);
        if (! $s->isDirty()) {
            throw ValidationException::withMessages(['session' => 'Belum ada perubahan jadwal.']);
        }
        self::check($s);
        $s->save();
        if (! $order) {
            return;
        }
        $change = $proposal ?? new ScheduleChange([
            ...$before,
            'course_session_id' => $s->id,
            'order_id' => $order->id,
            'new_starts_at' => $s->starts_at,
            'new_ends_at' => $s->ends_at,
            'new_mentor_id' => $s->mentor_id,
            'reason' => $reason,
            'initiated_by_admin' => true,
        ]);
        $change->fill(['status' => 'approved', 'reviewed_at' => now(), 'admin_notes' => $note])->save();
        ScheduleChange::where('course_session_id', $s->id)->where('status', 'pending')->update(['status' => 'cancelled', 'reviewed_at' => now()]);
        Notification::where('course_session_id', $s->id)->where('type', 'schedule_reminder')->whereIn('status', ['failed', 'pending'])->update(['status' => 'cancelled']);
        self::notify($order, $s, $change);
        Notification::remind($order, $s, $change->id);
    }

    private static function notify(Order $order, CourseSession $session, ScheduleChange $change): void
    {
        $format = fn (CarbonImmutable $time): string => $time->setTimezone('Asia/Jakarta')->format('d-m-Y H:i').' WIB';
        $before = $format($change->old_starts_at).' – '.$format($change->old_ends_at);
        $after = $format($change->new_starts_at).' – '.$format($change->new_ends_at);
        $rejected = $change->status === 'rejected';
        $result = match (true) {
            $rejected => "Pengajuan ditolak. Alasan: {$change->admin_notes}",
            $change->initiated_by_admin => "Jadwal diubah oleh admin. Jadwal baru: {$after}.",
            default => "Pengajuan disetujui. Jadwal baru: {$after}.",
        };
        $body = "{$order->item_name} · Sesi {$session->session_number} {$session->title}\nJadwal semula: {$before}.\n{$result}";
        foreach (['email', 'whatsapp'] as $channel) {
            Notification::record($order, $rejected ? 'schedule_rejected' : 'schedule_changed', $body, $channel, $session, $change->id);
        }
    }
}
