<?php

namespace App\Services;

use App\Models\CoursePackage;
use App\Models\CourseSession;
use Illuminate\Support\Facades\DB;

class CourseCatalog
{
    /**
     * @return list<array{
     *     id: int, name: string, description: string|null,
     *     subject: array{id: int, name: string, imageUrl: string|null},
     *     basePrice: int, includedStudents: int, extraStudentPrice: int,
     *     sessions: list<array{id: int, mentor: string, startsAt: string, endsAt: string}>
     * }>
     */
    public function available(?int $courseId = null): array
    {
        $now = now()->utc();

        $packages = DB::transaction(fn () => CoursePackage::query()
            ->when($courseId !== null, fn ($query) => $query->whereKey($courseId))
            ->select('id', 'subject_id', 'name', 'description', 'base_price', 'included_students', 'extra_student_price')
            ->where('is_active', true)
            ->whereRelation('subject', 'is_active', true)
            ->has('sessions')
            ->whereDoesntHave('sessions', fn ($query) => $query->where('starts_at', '<=', $now))
            ->doesntHave('paidOrder')
            ->withMin('sessions', 'starts_at')
            ->orderBy('sessions_min_starts_at')
            ->orderBy('id')
            ->with([
                'subject:id,name,image_file_id',
                'subject.imageFile' => fn ($query) => $query->select('id', 'disk', 'path')->where('disk', 'public'),
                'sessions' => fn ($query) => $query->select('id', 'course_package_id', 'mentor_id', 'starts_at', 'ends_at')
                    ->orderBy('starts_at')->orderBy('id'),
                'sessions.mentor:id,name',
            ])
            ->get());

        return array_values($packages->map(fn (CoursePackage $package) => [
            'id' => $package->id,
            'name' => $package->name,
            'description' => $package->description,
            'subject' => [
                'id' => $package->subject->id,
                'name' => $package->subject->name,
                'imageUrl' => $package->subject->imageFile?->url(),
            ],
            'basePrice' => $package->base_price,
            'includedStudents' => $package->included_students,
            'extraStudentPrice' => $package->extra_student_price,
            'sessions' => array_values($package->sessions->map(fn (CourseSession $session) => [
                'id' => $session->id,
                'mentor' => $session->mentor->name,
                'startsAt' => $session->starts_at->toIso8601String(),
                'endsAt' => $session->ends_at->toIso8601String(),
            ])->all()),
        ])->all());
    }
}
