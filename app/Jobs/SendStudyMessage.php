<?php

namespace App\Jobs;

use App\Models\Notification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

class SendStudyMessage implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 30;

    public int $uniqueFor = 120;

    public function __construct(public int $id) {}

    public function uniqueId(): string
    {
        return (string) $this->id;
    }

    public function handle(): void
    {
        if (! config('services.study.enabled')) {
            return;
        }
        $n = Notification::with(['order', 'courseSession'])->find($this->id);
        if (! $n || ! $n->order || $n->order->is_demo || $n->status !== 'pending' || $n->scheduled_at->isFuture()) {
            return;
        }
        $pending = Notification::whereKey($this->id)->where('status', 'pending')->where('scheduled_at', '<=', now());
        if ($n->type === 'schedule_reminder' && (! $n->courseSession || $n->courseSession->starts_at->isPast() || $n->order->status !== 'paid')) {
            $pending->update(['status' => 'cancelled']);

            return;
        }
        $wa = $n->channel === 'whatsapp';
        if ($wa ? ! config('services.study.fonnte') : (config('mail.default') !== 'smtp' || ! config('mail.mailers.smtp.username') || ! config('mail.mailers.smtp.password'))) {
            return;
        }
        if (! $pending->increment('attempts', 1, ['status' => 'processing', 'provider' => $wa ? 'Fonnte' : 'SMTP'])) {
            return;
        }
        try {
            $id = null;
            if ($wa) {
                $r = Http::withHeaders(['Authorization' => config('services.study.fonnte')])->asForm()->timeout(12)->withoutRedirecting()->post('https://api.fonnte.com/send', ['target' => $n->recipient, 'message' => $n->message_encrypted, 'countryCode' => '62']);
                if (! $r->successful() || $r->json('status') !== true) {
                    $this->failDelivery('Fonnte menolak pesan. Periksa konfigurasi dan tujuan.');

                    return;
                }
                $id = $r->json('id');
                if (is_array($id)) {
                    $id = reset($id);
                }
            } else {
                $sent = Mail::raw($n->message_encrypted, fn ($mail) => $mail->to($n->recipient)->subject('NAVA Study · '.Notification::LABELS[$n->type]));
                if (! $sent) {
                    $this->failDelivery('Email tidak terkirim.');

                    return;
                }
                $id = $sent->getMessageId();
            }
            $n->update(['status' => 'sent', 'sent_at' => now(), 'error_message' => null, 'provider_message_id' => $id]);
        } catch (\Throwable) {
            $this->failDelivery('Status belum pasti. Periksa riwayat penyedia sebelum mengirim ulang.');
        }
    }

    public function failed(?\Throwable $e): void
    {
        $this->failDelivery('Proses terhenti. Periksa riwayat penyedia sebelum mengirim ulang.');
    }

    private function failDelivery(string $message): void
    {
        Notification::whereKey($this->id)->where('status', 'processing')->update(['status' => 'failed', 'error_message' => $message]);
    }
}
