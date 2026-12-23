<?php

use App\Jobs\SendStudyMessage;
use App\Models\Notification;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::call(function (): void {
    Notification::where('status', 'pending')->where('scheduled_at', '<=', now())
        ->whereHas('order', fn ($q) => $q->where('delivery_enabled', true)->when(! app()->isLocal(), fn ($q) => $q->where('is_demo', false)))
        ->when(! config('services.study.fonnte'), fn ($q) => $q->where('channel', '!=', 'whatsapp'))
        ->when(config('mail.default') !== 'smtp' || ! config('mail.mailers.smtp.username') || ! config('mail.mailers.smtp.password'), fn ($q) => $q->where('channel', '!=', 'email'))
        ->orderBy('scheduled_at')->limit(100)->pluck('id')->each(function ($id): void {
            dispatch(new SendStudyMessage($id))->onQueue('study');
        });
})->name('study:due')->everyMinute()->when(fn () => config('services.study.enabled'))->withoutOverlapping(3);
Schedule::command('queue:work --queue=study --stop-when-empty --max-time=45 --tries=1')->everyMinute()->when(fn () => config('services.study.enabled'))->withoutOverlapping(3);
