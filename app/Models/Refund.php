<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $order_id
 * @property int $amount
 * @property string $reason
 * @property int $refund_proof_file_id
 * @property CarbonImmutable $refunded_at
 */
#[Fillable(['order_id', 'amount', 'reason', 'refund_proof_file_id', 'refunded_at'])]
class Refund extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'order_id' => 'integer',
            'amount' => 'integer',
            'refund_proof_file_id' => 'integer',
            'refunded_at' => 'immutable_datetime',
        ];
    }

    /** @return Relations\BelongsTo<Order,$this> */
    public function order(): Relations\BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    /** @return Relations\BelongsTo<File,$this> */
    public function refundProofFile(): Relations\BelongsTo
    {
        return $this->belongsTo(File::class, 'refund_proof_file_id');
    }
}
