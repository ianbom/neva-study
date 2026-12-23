<?php

namespace App\Services;

use App\Models\File;
use App\Models\Order;
use Dompdf\Dompdf;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class PaymentReceipt
{
    public function forOrder(Order $order): File
    {
        $path = null;
        try {
            return DB::transaction(function () use ($order, &$path): File {
                $payment = Order::lockForUpdate()->findOrFail($order->id);

                return $this->resolve($payment, $path);
            });
        } catch (\Throwable $e) {
            if ($path !== null) {
                Storage::disk('local')->delete($path);
            }
            throw $e;
        }
    }

    private function resolve(Order $order, ?string &$path): File
    {
        if ($order->status !== 'paid' || ! $order->reviewed_at) {
            throw new RuntimeException('Pembayaran belum disetujui.');
        }
        $disk = Storage::disk('local');
        $file = $order->paymentReceiptFile;
        if ($file) {
            if ($file->disk !== 'local' || $file->mime_type !== 'application/pdf') {
                throw new RuntimeException('Berkas bukti pembayaran tidak valid.');
            }
            if ($disk->exists($file->path)) {
                return $file;
            }
        }
        $order->load('bankAccount');
        $pdf = new Dompdf;
        $pdf->setPaper('A4');
        $pdf->loadHtml(view('invoice', ['order' => $order, 'pdf' => true])->render(), 'UTF-8');
        $pdf->render();
        $bytes = $pdf->output();
        $path = 'receipts/'.bin2hex(random_bytes(20)).'.pdf';
        if (! str_starts_with($bytes, '%PDF-') || ! $disk->put($path, $bytes)) {
            throw new RuntimeException('Bukti pembayaran tidak dapat disimpan.');
        }
        $file ??= new File;
        $file->fill([
            'disk' => 'local', 'path' => $path,
            'original_name' => "Bukti-Pembayaran-{$order->order_number}.pdf",
            'mime_type' => 'application/pdf', 'extension' => 'pdf', 'size_bytes' => strlen($bytes),
        ])->saveOrFail();
        $order->paymentReceiptFile()->associate($file);
        $order->saveOrFail();

        return $file;
    }
}
