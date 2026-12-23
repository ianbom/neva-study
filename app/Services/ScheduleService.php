<?php

namespace App\Services;

use App\Models\CoursePackage;
use App\Models\CourseSession;
use App\Models\Notification;
use App\Models\ScheduleChange;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleService
{
    /** @param array<string,mixed> $data */
    public function update(CourseSession $session, array $data): void
    {
        DB::transaction(fn () => self::change($session, self::attributes($data), $data['reason'], version: $data['original']), 3);
    }

    public function decide(ScheduleChange $change, string $decision, ?string $note): void
    {
        DB::transaction(function () use ($decision, $note, $change): void {
            $proposal = ScheduleChange::lockForUpdate()->findOrFail($change->id);
            $session = $proposal->courseSession;
            $order = $proposal->order;
            if (! $session || ! $order || $order->status !== 'paid' || $order->course_package_id !== $session->course_package_id || $proposal->status !== 'pending') {
                throw ValidationException::withMessages(['status' => 'Pengajuan ini sudah diproses atau tidak sesuai dengan pesanan lunas. Muat ulang daftar.']);
            }
            if ($decision === 'rejected') {
                $proposal->update(['status' => 'rejected', 'reviewed_at' => now(), 'admin_notes' => $note]);
                Notification::record($order, 'schedule_rejected', 'Perubahan ditolak. '.$proposal->admin_notes, 'whatsapp', $session, $proposal->id);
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
            if ($proposal->status !== 'pending' || $proposal->order_id !== $order?->id || $proposal->old_mentor_id !== $s->mentor_id || ! $proposal->old_starts_at->eq($s->starts_at) || ! $proposal->old_ends_at->eq($s->ends_at)) {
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
        $when = $s->starts_at->setTimezone('Asia/Jakarta')->format('d-m-Y H:i');
        Notification::record($order, 'schedule_changed', "Jadwal {$s->title} diperbarui: $when WIB. {$s->notes}", 'whatsapp', $s, $change->id);
        Notification::remind($order, $s, $change->id);
    }
}
