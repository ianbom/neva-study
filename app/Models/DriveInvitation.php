<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $order_id
 * @property string $invited_email
 * @property CarbonImmutable $invited_at
 */
#[Fillable(['order_id', 'invited_email', 'invited_at'])]
class DriveInvitation extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return ['order_id' => 'integer', 'invited_at' => 'immutable_datetime'];
    }

    /** @return Relations\BelongsTo<Order,$this> */
    public function order(): Relations\BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id');
    }
}
