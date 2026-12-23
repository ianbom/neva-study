<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderLookupRequest;
use App\Http\Requests\ProposeScheduleRequest;
use App\Models\CourseSession;
use App\Models\Order;
use App\Models\ScheduleChange;
use App\Services\ScheduleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class OrderLookupController
{
    private const ACCESS = 'order_lookup';

    private const IDLE_SECONDS = 30 * 60;

    public function show(Request $request): Response
    {
        if ($request->query()) {
            return to_route('order-lookup.show');
        }

        $order = $this->order($request);
        Inertia::encryptHistory();

        $response = Inertia::render('order-lookup', [
            'order' => $order ? [
                'name' => $order->item_name,
                'status' => $order->status,
                'reason' => $order->status === 'rejected' ? $order->rejection_reason : null,
                'participants' => $order->status === 'paid' ? $order->student_count : null,
                'sessions' => $order->status === 'paid' ? $this->sessions($order) : [],
                'expiresIn' => self::IDLE_SECONDS,
            ] : null,
        ])->toResponse($request);
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    public function store(OrderLookupRequest $request): RedirectResponse
    {
        $national = preg_replace('/^(?:0|\+?62)/', '', $request->validated('whatsapp'));
        $order = Order::whereNotNull('course_package_id')->whereNull('digital_product_id')
            ->where('order_number', $request->validated('order_number'))
            ->whereIn('customer_whatsapp', ["62{$national}", "0{$national}", "+62{$national}"])->first();

        if (! $order) {
            return to_route('order-lookup.show')->withErrors(['lookup' => OrderLookupRequest::ERROR]);
        }

        $request->session()->regenerate(true);
        $request->session()->put(self::ACCESS, ['id' => $order->id, 'activity' => now()->getTimestamp()]);
        Inertia::clearHistory();

        return to_route('order-lookup.show');
    }

    public function destroy(Request $request): RedirectResponse
    {
        $request->session()->forget(self::ACCESS);
        $request->session()->regenerate(true);
        Inertia::clearHistory();

        return to_route('order-lookup.show');
    }

    public function propose(ProposeScheduleRequest $request, CourseSession $session, ScheduleService $schedule): RedirectResponse
    {
        $order = $this->order($request);
        if (! $order) {
            return to_route('order-lookup.show')->withErrors(['lookup' => 'Akses berakhir. Cek pesanan kembali.']);
        }

        abort_unless($order->status === 'paid' && $order->course_package_id === $session->course_package_id, 404);
        $schedule->propose(
            $order,
            $session,
            $request->string('original')->toString(),
            $request->string('date')->toString(),
            $request->string('start')->toString(),
            $request->string('reason')->toString(),
        );

        return to_route('order-lookup.show');
    }

    private function order(Request $request): ?Order
    {
        $access = $request->session()->get(self::ACCESS);
        if ($access === null) {
            return null;
        }

        $now = now()->getTimestamp();
        $order = $access['activity'] > $now - self::IDLE_SECONDS
            ? Order::whereNotNull('course_package_id')->whereNull('digital_product_id')->whereKey($access['id'])->first()
            : null;

        if ($order) {
            $request->session()->put(self::ACCESS.'.activity', $now);
        } else {
            $request->session()->forget(self::ACCESS);
            Inertia::clearHistory();
        }

        return $order;
    }

    /** @return list<array<string, mixed>> */
    private function sessions(Order $order): array
    {
        $sessions = CourseSession::where('course_package_id', $order->course_package_id)->with('mentor')
            ->orderByRaw('CASE WHEN starts_at > ? THEN 0 ELSE 1 END', [now()])
            ->orderBy('starts_at')->orderBy('session_number')->get();
        $changes = ScheduleChange::where('order_id', $order->id)->latest('id')->get()->groupBy('course_session_id');

        return array_values($sessions->map(fn (CourseSession $session) => [
            'id' => $session->id,
            'number' => $session->session_number,
            'title' => $session->title,
            'start' => $session->starts_at->toIso8601String(),
            'end' => $session->ends_at->toIso8601String(),
            'tutor' => $session->mentor?->name,
            'notes' => $session->notes,
            'original' => ScheduleService::revision($session),
            'canPropose' => $session->starts_at->isFuture() && $changes->get($session->id)?->first()?->status !== 'pending',
            'changes' => $changes->get($session->id, collect())->map(fn (ScheduleChange $change) => [
                'id' => $change->id,
                'status' => $change->status,
                'admin' => $change->initiated_by_admin,
                'oldStart' => $change->old_starts_at->toIso8601String(),
                'oldEnd' => $change->old_ends_at->toIso8601String(),
                'newStart' => $change->new_starts_at->toIso8601String(),
                'newEnd' => $change->new_ends_at->toIso8601String(),
                'reason' => $change->status === 'rejected' ? $change->admin_notes : null,
            ])->values()->all(),
        ])->all());
    }
}
