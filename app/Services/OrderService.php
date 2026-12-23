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
    public function __construct(private readonly PaymentReceipt $receipts) {}

    public function review(Order $order, string $decision, ?string $reason): void
    {
        DB::transaction(function () use ($order, $decision, $reason): void {
            $package = $order->course_package_id ? CoursePackage::lockForUpdate()->findOrFail($order->course_package_id) : null;
            $payment = Order::lockForUpdate()->findOrFail($order->id);
            $this->requireStatus($payment, 'pending');
            Notification::where('order_id', $payment->id)->where('type', 'payment_submitted')
                ->whereIn('status', ['pending', 'failed'])->update(['status' => 'cancelled']);
            $payment->reviewed_at = now();
            if ($decision === 'reject') {
                $payment->status = 'rejected';
                $payment->rejection_reason = $reason ?? throw ValidationException::withMessages(['reason' => 'Tuliskan alasan penolakan pembayaran.']);
                Notification::payment($payment, 'payment_rejected', 'Pembayaran ditolak. Alasan: '.$payment->rejection_reason);
            } elseif ($decision === 'refund') {
                if (! $payment->digital_product_id || $payment->invitation()->exists()) {
                    throw ValidationException::withMessages(['decision' => 'Pilih pesanan produk digital yang belum menerima akses Drive.']);
                }
                $payment->status = 'refund_pending';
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

        if ($decision === 'approve') {
            try {
                $this->receipts->forOrder($order);
            } catch (\Throwable $error) {
                report($error);
            }
        }
    }

    public function receipt(Order $order): StreamedResponse
    {
        abort_unless($order->status === 'paid' && $order->reviewed_at, 404);
        $file = $this->receipts->forOrder($order);

        return Storage::disk('local')->response($file->path, $file->original_name, [
            'Content-Type' => 'application/pdf',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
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
        $text = 'Pembayaran Anda telah disetujui.';
        if ($package) {
            $text .= ' Buka Cek Pesanan di situs NAVA Study dengan nomor pesanan dan WhatsApp yang dipakai saat memesan.';
            foreach ($package->sessions as $session) {
                Notification::remind($payment, $session);
            }
        } else {
            $text .= ' Admin akan mengirim undangan Google Drive ke alamat email pemesan.';
        }
        Notification::payment($payment, 'payment_approved', $text);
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
                if ($payment->digital_product_id && $payment->invitation()->exists()) {
                    throw ValidationException::withMessages(['order' => 'Akses Drive sudah diberikan. Refund tidak dapat dicatat.']);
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
                Notification::payment($payment, 'refund_completed', 'Dana telah dikembalikan sepenuhnya. Bukti transfer balik terlampir.');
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
