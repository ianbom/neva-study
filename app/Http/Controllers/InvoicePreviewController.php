<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use App\Models\Order;
use Illuminate\View\View;

class InvoicePreviewController extends Controller
{
    public function __invoke(string $type = 'kelas'): View
    {
        $course = $type === 'kelas';
        $order = new Order([
            'is_demo' => true,
            'order_number' => 'NS-20261223-0041',
            'customer_name' => 'Adinda Putri Maharani',
            'customer_email' => 'adinda@example.test',
            'item_name' => $course ? 'Paket Statistika Bisnis' : 'Modul Manajemen Keuangan',
            'course_package_id' => $course ? 1 : null,
            'digital_product_id' => $course ? null : 1,
            'student_count' => $course ? 11 : null,
            'included_students' => $course ? 9 : null,
            'extra_student_price' => $course ? 100000 : null,
            'base_price' => $course ? 900000 : 50000,
            'total_price' => $course ? 1100000 : 50000,
            'status' => 'paid',
            'reviewed_at' => '2026-12-23 03:15:00 UTC',
        ]);
        $order->setRelation('bankAccount', new BankAccount([
            'bank_name' => 'BCA',
            'account_number' => '0000004821',
            'account_holder' => 'NAVA Study',
        ]));

        return view('invoice', ['order' => $order]);
    }
}
