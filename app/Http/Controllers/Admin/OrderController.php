<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\InviteRequest;
use App\Http\Requests\Admin\ProofRequest;
use App\Http\Requests\Admin\RefundRequest;
use App\Http\Requests\Admin\RetryNotificationRequest;
use App\Http\Requests\Admin\ReviewPaymentRequest;
use App\Models\File;
use App\Models\Notification;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController
{
    public function __construct(private readonly OrderService $orders) {}

    public function review(ReviewPaymentRequest $request, Order $order): RedirectResponse
    {
        $this->orders->review($order, $request->validated('decision'), $request->validated('reason'));

        return back();
    }

    public function refund(RefundRequest $request, Order $order): RedirectResponse
    {
        $this->orders->refund(
            $order,
            $request->validated('time'),
            (int) $request->validated('amount'),
            $request->validated('reason'),
            $request->validated('image'),
        );

        return back();
    }

    public function invite(InviteRequest $request, Order $order): RedirectResponse
    {
        $this->orders->invite($order);

        return back();
    }

    public function retry(RetryNotificationRequest $request, Notification $notification): RedirectResponse
    {
        $this->orders->retry($notification);

        return back();
    }

    public function receipt(ProofRequest $request, Order $order): StreamedResponse
    {
        return $this->orders->receipt($order);
    }

    public function file(ProofRequest $request, File $file): StreamedResponse
    {
        return $this->orders->file($file);
    }
}
