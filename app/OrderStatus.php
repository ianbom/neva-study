<?php

namespace App;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Paid = 'paid';
    case Rejected = 'rejected';
    case RefundPending = 'refund_pending';
    case Refunded = 'refunded';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu verifikasi',self::Paid => 'Lunas',self::Rejected => 'Ditolak',self::RefundPending => 'Menunggu refund',self::Refunded => 'Dikembalikan',
        };
    }
}
