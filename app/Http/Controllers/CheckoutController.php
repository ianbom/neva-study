<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCheckoutRequest;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController
{
    public function show(Request $request, int $course, CheckoutService $checkout): Response
    {
        return Inertia::render('checkout', $checkout->form($course, $request->old('token')));
    }

    public function store(StoreCheckoutRequest $request, int $course, CheckoutService $checkout): RedirectResponse
    {
        return $this->confirm($request, $checkout->submit($course, $request->validated()));
    }

    public function showProduct(Request $request, int $product, CheckoutService $checkout): Response
    {
        return Inertia::render('checkout', $checkout->form($product, $request->old('token'), digital: true));
    }

    public function storeProduct(StoreCheckoutRequest $request, int $product, CheckoutService $checkout): RedirectResponse
    {
        return $this->confirm($request, $checkout->submit($product, $request->validated(), digital: true));
    }

    private function confirm(Request $request, Order $order): RedirectResponse
    {
        $request->session()->put('checkout_receipt', $order->id);

        return to_route('checkout.success');
    }

    public function success(Request $request): Response|RedirectResponse
    {
        $receipt = $request->session()->get('checkout_receipt');
        $order = is_int($receipt) ? Order::find($receipt) : null;
        if (! $order) {
            return to_route('courses');
        }

        return Inertia::render('checkout-success', ['receipt' => [
            'number' => $order->order_number,
            'name' => $order->item_name,
            'total' => $order->total_price,
            'demo' => $order->is_demo,
            'status' => $order->status,
            ...($order->digital_product_id ? [
                'email' => $order->customer_email,
                'invited' => $order->invitation()->exists(),
                'reason' => $order->rejection_reason,
            ] : []),
        ]]);
    }
}
