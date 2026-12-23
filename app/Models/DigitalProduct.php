<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int|null $subject_id
 * @property string $name
 * @property string|null $description
 * @property string $type
 * @property int|null $image_file_id
 * @property int $price
 * @property string $drive_url
 * @property bool $is_active
 */
#[Fillable(['subject_id', 'name', 'description', 'type', 'image_file_id', 'price', 'drive_url', 'is_active'])]
class DigitalProduct extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return ['subject_id' => 'integer', 'image_file_id' => 'integer', 'price' => 'integer', 'is_active' => 'boolean'];
    }

    /** @return Relations\HasMany<Order,$this> */
    public function orders(): Relations\HasMany
    {
        return $this->hasMany(Order::class);
    }

    /** @return Relations\BelongsTo<Subject,$this> */
    public function subject(): Relations\BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    /** @return Relations\BelongsTo<File,$this> */
    public function imageFile(): Relations\BelongsTo
    {
        return $this->belongsTo(File::class, 'image_file_id');
    }
}
