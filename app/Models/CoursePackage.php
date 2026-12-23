<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $subject_id
 * @property string $name
 * @property string|null $description
 * @property int|null $image_file_id
 * @property int $base_price
 * @property int $included_students
 * @property int $extra_student_price
 * @property bool $is_active
 */
#[Fillable([
    'subject_id',
    'name',
    'description',
    'image_file_id',
    'base_price',
    'included_students',
    'extra_student_price',
    'is_active',
])]
class CoursePackage extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'subject_id' => 'integer',
            'image_file_id' => 'integer',
            'base_price' => 'integer',
            'included_students' => 'integer',
            'extra_student_price' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /** @return Relations\HasMany<CourseSession,$this> */
    public function sessions(): Relations\HasMany
    {
        return $this->hasMany(CourseSession::class);
    }

    /** @return Relations\HasMany<Order,$this> */
    public function orders(): Relations\HasMany
    {
        return $this->hasMany(Order::class);
    }

    /** @return Relations\HasOne<Order,$this> */
    public function paidOrder(): Relations\HasOne
    {
        return $this->hasOne(Order::class)->where('status', 'paid');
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
