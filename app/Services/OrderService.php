<?php

namespace App\Services;

use App\Models\CoursePackage;
use App\Models\DriveInvitation;
use App\Models\File;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Refund;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderService
{
    public function review(Order $order, string $decision, ?string $reason): void
    {
        DB::transaction(function () use ($order, $decision, $reason): void {
            $package = $order->course_package_id ? CoursePackage::lockForUpdate()->findOrFail($order->course_package_id) : null;
            $payment = Order::lockForUpdate()->findOrFail($order->id);
            $this->requireStatus($payment, 'pending');
            $payment->reviewed_at = now();
            if ($decision === 'reject') {
                $payment->status = 'rejected';
                $payment->rejection_reason = $reason ?? throw ValidationException::withMessages(['reason' => 'Tuliskan alasan penolakan pembayaran.']);
                Notification::record($payment, 'payment_rejected', 'Pembayaran ditolak. '.$payment->rejection_reason);
            } else {
                $duplicate = $package && $package->paidOrder()->lockForUpdate()->first();
                if ($duplicate !== ($decision === 'duplicate')) {
                    throw ValidationException::withMessages(['decision' => 'Status paket berubah. Muat ulang dan periksa mutasi sebelum memutuskan.']);
                }
                if ($duplicate) {
                    $payment->status = 'refund_pending';
                } else {
                    $this->approve($payment, $package);
                }
            }
            $payment->save();
        }, 3);
    }

    private function approve(Order $payment, ?CoursePackage $package): void
    {
        if ($package && $payment->total_price !== Order::total(
            $payment->base_price,
            (int) $payment->student_count,
            (int) $payment->included_students,
            (int) $payment->extra_student_price,
        )) {
            throw ValidationException::withMessages(['decision' => 'Total pesanan tidak sesuai dengan tarif dan jumlah peserta. Periksa rincian sebelum menyetujui.']);
        }
        $payment->status = 'paid';
        $text = "Pembayaran {$payment->item_name} sebesar Rp".number_format($payment->total_price, 0, ',', '.').' telah disetujui.';
        if ($package) {
            $text .= ' Kode akses jadwal: '.$payment->issueCode();
            Notification::record($payment, 'payment_approved', $text, 'whatsapp');
            foreach ($package->sessions as $session) {
                Notification::remind($payment, $session);
            }
        }
        Notification::record($payment, 'payment_approved', $text);
    }

    private function requireStatus(Order $order, string $status): void
    {
        if ($order->status !== $status) {
            throw ValidationException::withMessages(['status' => 'Status pesanan sudah berubah. Muat ulang detail.']);
        }
    }

    public function refund(Order $order, string $timeWib, int $amount, string $reason, UploadedFile $proof): void
    {
        $time = CarbonImmutable::parse($timeWib, 'Asia/Jakarta')->utc();
        $this->requireStatus($order, 'refund_pending');
        $file = File::store($proof, 'local');
        try {
            DB::transaction(function () use ($order, $file, $time, $amount, $reason): void {
                $payment = Order::lockForUpdate()->findOrFail($order->id);
                $this->requireStatus($payment, 'refund_pending');
                if (! $payment->course_package_id) {
                    throw ValidationException::withMessages(['order' => 'Refund transfer kedua hanya tersedia untuk pesanan kursus.']);
                }
                if ($amount !== $payment->total_price) {
                    throw ValidationException::withMessages(['amount' => 'Nominal refund harus sama dengan total pesanan.']);
                }
                if ($time->isFuture() || $time->lt(($payment->reviewed_at ?? $payment->payment_submitted_at)->startOfMinute())) {
                    throw ValidationException::withMessages(['time' => 'Waktu transfer balik harus antara waktu verifikasi dan saat ini (WIB).']);
                }
                Refund::create([
                    'order_id' => $payment->id,
                    'amount' => $payment->total_price,
                    'reason' => $reason,
                    'refunded_at' => $time,
                    'refund_proof_file_id' => $file->id,
                ]);
                $payment->update(['status' => 'refunded']);
                Notification::record($payment, 'refund_completed', 'Pengembalian dana penuh sudah dicatat.');
            });
        } catch (\Throwable $e) {
            $file->discard();
            throw $e;
        }
    }

    public function invite(Order $order): void
    {
        DB::transaction(function () use ($order): void {
            $payment = Order::lockForUpdate()->findOrFail($order->id);
            $this->requireStatus($payment, 'paid');
            if (! $payment->digital_product_id || $payment->invitation()->exists()) {
                throw ValidationException::withMessages(['order' => 'Pilih pesanan digital lunas yang belum menerima undangan Drive.']);
            }
            DriveInvitation::create(['order_id' => $payment->id, 'invited_email' => $payment->customer_email, 'invited_at' => now()]);
            Notification::record($payment, 'drive_invited', "Akses {$payment->item_name} telah diberikan melalui Google Drive.");
        });
    }

    public function retry(Notification $notification): void
    {
        if (! Notification::whereKey($notification->id)->where('status', 'failed')->update(['status' => 'pending', 'scheduled_at' => now(), 'error_message' => null])) {
            throw ValidationException::withMessages(['status' => 'Hanya pesan gagal yang dapat dijadwalkan ulang.']);
        }
    }

    public function file(File $file): StreamedResponse
    {
        abort_unless($file->disk === 'local' && (Order::where('payment_proof_file_id', $file->id)->exists() || Refund::where('refund_proof_file_id', $file->id)->exists()) && Storage::disk('local')->exists($file->path), 404);

        return Storage::disk('local')->response($file->path, null, ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff']);
    }
}
