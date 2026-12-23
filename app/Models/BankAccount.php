<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property string $bank_name
 * @property string $account_number
 * @property string $account_holder
 * @property bool $is_active
 */
#[Fillable(['bank_name', 'account_number', 'account_holder', 'is_active'])]
class BankAccount extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    /** @return Relations\HasMany<Order,$this> */
    public function orders(): Relations\HasMany
    {
        return $this->hasMany(Order::class);
    }
}
