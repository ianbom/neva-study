<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $course_package_id
 * @property int $mentor_id
 * @property int $session_number
 * @property string|null $title
 * @property CarbonImmutable $starts_at
 * @property CarbonImmutable $ends_at
 * @property string|null $notes
 */
#[Fillable(['course_package_id', 'mentor_id', 'session_number', 'title', 'starts_at', 'ends_at', 'notes'])]
class CourseSession extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'course_package_id' => 'integer',
            'mentor_id' => 'integer',
            'session_number' => 'integer',
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
        ];
    }

    /** @return Relations\BelongsTo<CoursePackage,$this> */
    public function coursePackage(): Relations\BelongsTo
    {
        return $this->belongsTo(CoursePackage::class, 'course_package_id');
    }

    /** @return Relations\BelongsTo<User,$this> */
    public function mentor(): Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }
}
