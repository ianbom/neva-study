<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\DecideScheduleRequest;
use App\Http\Requests\Admin\SessionRequest;
use App\Models\CourseSession;
use App\Models\ScheduleChange;
use App\Services\ScheduleService;
use Illuminate\Http\RedirectResponse;

class ScheduleController
{
    public function __construct(private readonly ScheduleService $schedule) {}

    public function update(SessionRequest $request, CourseSession $session): RedirectResponse
    {
        $this->schedule->update($session, $request->validated());

        return back();
    }

    public function decide(DecideScheduleRequest $request, ScheduleChange $change): RedirectResponse
    {
        $this->schedule->decide($change, $request->validated('decision'), $request->validated('note'));

        return back();
    }
}
