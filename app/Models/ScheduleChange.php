<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property int $course_session_id
 * @property int $order_id
 * @property CarbonImmutable $old_starts_at
 * @property CarbonImmutable $old_ends_at
 * @property int $old_mentor_id
 * @property CarbonImmutable $new_starts_at
 * @property CarbonImmutable $new_ends_at
 * @property int $new_mentor_id
 * @property string $reason
 * @property bool $initiated_by_admin
 * @property string $status
 * @property CarbonImmutable|null $reviewed_at
 * @property string|null $admin_notes
 */
#[Fillable([
    'course_session_id',
    'order_id',
    'old_starts_at',
    'old_ends_at',
    'old_mentor_id',
    'new_starts_at',
    'new_ends_at',
    'new_mentor_id',
    'reason',
    'initiated_by_admin',
    'status',
    'reviewed_at',
    'admin_notes',
])]
class ScheduleChange extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'course_session_id' => 'integer',
            'order_id' => 'integer',
            'old_starts_at' => 'immutable_datetime',
            'old_ends_at' => 'immutable_datetime',
            'old_mentor_id' => 'integer',
            'new_starts_at' => 'immutable_datetime',
            'new_ends_at' => 'immutable_datetime',
            'new_mentor_id' => 'integer',
            'initiated_by_admin' => 'boolean',
            'reviewed_at' => 'immutable_datetime',
        ];
    }

    /** @return Relations\BelongsTo<CourseSession,$this> */
    public function courseSession(): Relations\BelongsTo
    {
        return $this->belongsTo(CourseSession::class, 'course_session_id');
    }

    /** @return Relations\BelongsTo<Order,$this> */
    public function order(): Relations\BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    /** @return Relations\BelongsTo<User,$this> */
    public function oldMentor(): Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'old_mentor_id');
    }

    /** @return Relations\BelongsTo<User,$this> */
    public function newMentor(): Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'new_mentor_id');
    }
}
