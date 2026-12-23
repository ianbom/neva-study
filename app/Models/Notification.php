<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $order_id
 * @property int|null $course_session_id
 * @property string $channel
 * @property string $type
 * @property string $recipient
 * @property string $message_encrypted
 * @property string $status
 * @property CarbonImmutable $scheduled_at
 * @property CarbonImmutable|null $sent_at
 * @property string|null $provider
 * @property string|null $provider_message_id
 * @property string $deduplication_key
 * @property int $attempts
 * @property string|null $error_message
 */
#[Fillable([
    'order_id',
    'course_session_id',
    'channel',
    'type',
    'recipient',
    'message_encrypted',
    'status',
    'scheduled_at',
    'sent_at',
    'provider',
    'provider_message_id',
    'deduplication_key',
    'attempts',
    'error_message',
])]
class Notification extends Model
{
    protected $hidden = ['access_code_hash', 'access_code_encrypted', 'message_encrypted'];

    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'order_id' => 'integer',
            'course_session_id' => 'integer',
            'message_encrypted' => 'encrypted',
            'scheduled_at' => 'immutable_datetime',
            'sent_at' => 'immutable_datetime',
            'attempts' => 'integer',
        ];
    }

    /** @return Relations\BelongsTo<Order,$this> */
    public function order(): Relations\BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    /** @return Relations\BelongsTo<CourseSession,$this> */
    public function courseSession(): Relations\BelongsTo
    {
        return $this->belongsTo(CourseSession::class, 'course_session_id');
    }

    public const LABELS = [
        'payment_submitted' => 'Bukti pembayaran diterima',
        'payment_approved' => 'Pembayaran disetujui',
        'payment_rejected' => 'Pembayaran ditolak',
        'schedule_reminder' => 'Pengingat belajar',
        'schedule_changed' => 'Jadwal berubah',
        'schedule_rejected' => 'Perubahan ditolak',
        'refund_completed' => 'Dana dikembalikan',
        'drive_invited' => 'Undangan Drive',
    ];

    public static function payment(Order $order, string $type, string $message): void
    {
        $amount = number_format($order->total_price, 0, ',', '.');
        $body = "Halo {$order->customer_name},\n{$order->item_name} · Rp{$amount}\n\n".$message;
        if ($type !== 'refund_completed') {
            self::record($order, $type, $body, 'whatsapp');
        }
        if ($type === 'payment_approved') {
            $body .= "\nBukti pembayaran PDF terlampir.";
        }
        self::record($order, $type, $body);
    }

    public static function record(Order $order, string $type, string $body, string $channel = 'email', ?CourseSession $session = null, int $revision = 0): void
    {
        $time = now();
        if ($type === 'schedule_reminder' && $session) {
            if ($session->starts_at->lte($time)) {
                return;
            }
            $time = $session->starts_at->subHours(8)->max($time);
        }
        $recipient = $channel === 'email' ? $order->customer_email : $order->customer_whatsapp;
        if (! $recipient) {
            return;
        }
        self::firstOrCreate(['deduplication_key' => implode(':', [$order->id, $type, $channel, $session?->id, $revision])],
            [
                'order_id' => $order->id,
                'course_session_id' => $session?->id,
                'type' => $type,
                'channel' => $channel,
                'recipient' => $recipient,
                'scheduled_at' => $time,
                'message_encrypted' => "NAVA Study · {$order->order_number}\n".$body,
                'status' => 'pending',
            ]);
    }

    public static function remind(Order $order, CourseSession $session, int $revision = 0): void
    {
        $when = $session->starts_at->setTimezone('Asia/Jakarta')->format('d-m-Y H:i');
        self::record($order, 'schedule_reminder', "Pengingat {$order->item_name}, {$session->title}: $when WIB. {$session->notes}", 'whatsapp', $session, $revision);
    }
}
