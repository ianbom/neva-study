<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property int|null $image_file_id
 * @property bool $is_active
 */
#[Fillable(['name', 'description', 'image_file_id', 'is_active'])]
class Subject extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return ['image_file_id' => 'integer', 'is_active' => 'boolean'];
    }

    /** @return Relations\HasMany<CoursePackage,$this> */
    public function packages(): Relations\HasMany
    {
        return $this->hasMany(CoursePackage::class);
    }

    /** @return Relations\HasMany<DigitalProduct,$this> */
    public function products(): Relations\HasMany
    {
        return $this->hasMany(DigitalProduct::class);
    }

    /** @return Relations\BelongsTo<File,$this> */
    public function imageFile(): Relations\BelongsTo
    {
        return $this->belongsTo(File::class, 'image_file_id');
    }
}
