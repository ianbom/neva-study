<?php

namespace App\Services;

use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\DigitalProduct;
use App\Models\File;
use App\Models\Notification;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    public function __construct(private readonly CourseCatalog $catalog, private readonly DigitalProductCatalog $products) {}

    /** @return array<string,mixed> */
    public function form(int $id, mixed $previous, bool $digital = false): array
    {
        $key = $digital ? 'product_checkouts' : 'course_checkouts';
        $kind = $digital ? 'product' : 'course';
        $forms = session()->get($key, []);
        if (is_string($previous) && isset($forms[$previous]) && $forms[$previous]['props'][$kind]['id'] === $id) {
            return $forms[$previous]['props'];
        }

        $item = ($digital ? $this->products : $this->catalog)->available($id)[0] ?? null;
        $banks = $item ? BankAccount::where('is_active', true)->orderBy('bank_name')->orderBy('id')
            ->get()->map(self::account(...))->all() : [];
        $token = $banks ? bin2hex(random_bytes(16)) : null;
        $props = [$kind => $item, 'banks' => $banks, 'token' => $token];

        if ($token) {
            $forms[$token] = [
                'props' => $props,
                'number' => 'ORD-'.strtoupper(bin2hex(random_bytes(8))),
            ];
            session()->put($key, array_slice($forms, -10, null, true));
        }

        return $props;
    }

    /** @return array{id:int,name:string,holder:string,number:string,demo:bool} */
    private static function account(BankAccount $bank): array
    {
        return [
            'id' => $bank->id,
            'name' => $bank->bank_name,
            'holder' => $bank->account_holder,
            'number' => $bank->account_number,
            'demo' => $bank->account_holder === 'NAVA Study (Contoh)',
        ];
    }

    /** @param array<string,mixed> $data */
    public function submit(int $id, array $data, bool $digital = false): Order
    {
        $key = $digital ? 'product_checkouts' : 'course_checkouts';
        $form = session()->get($key.'.'.$data['token']);
        $item = $form['props'][$digital ? 'product' : 'course'] ?? null;
        if (! $item || $item['id'] !== $id) {
            throw ValidationException::withMessages(['checkout' => 'Formulir tidak berlaku lagi.']);
        }

        $bankId = (int) $data['bank_account_id'];
        $account = array_column($form['props']['banks'], null, 'id')[$bankId] ?? null;
        if (! $account) {
            throw ValidationException::withMessages(['bank_account_id' => 'Pilih salah satu rekening yang ditampilkan saat membuka formulir.']);
        }

        $proof = null;
        try {
            return DB::transaction(function () use ($id, $form, $item, $digital, $data, $bankId, $account, &$proof): Order {
                $model = $digital ? DigitalProduct::class : CoursePackage::class;
                $model::lockForUpdate()->findOrFail($id);
                $existing = Order::where('order_number', $form['number'])->first();
                if ($existing) {
                    return $existing;
                }

                $bank = BankAccount::lockForUpdate()->find($bankId);
                if (! $bank || self::account($bank) !== $account) {
                    throw ValidationException::withMessages(['checkout' => 'Identitas rekening telah berubah.']);
                }

                $students = $digital ? null : (int) $data['students'];
                $base = $digital ? $item['price'] : $item['basePrice'];
                $total = $students === null ? $base : Order::total($base, $students, $item['includedStudents'], $item['extraStudentPrice']);
                $proof = File::store($data['image'], 'local');

                $order = Order::create([
                    'order_number' => $form['number'],
                    'course_package_id' => $digital ? null : $id,
                    'digital_product_id' => $digital ? $id : null,
                    'bank_account_id' => $bankId,
                    'customer_name' => $data['name'],
                    'customer_email' => mb_strtolower($data['email']),
                    'customer_whatsapp' => preg_replace('/^(?:0|\+62)/', '62', $data['whatsapp']),
                    'item_name' => $item['name'],
                    'student_count' => $students,
                    'base_price' => $base,
                    'included_students' => $item['includedStudents'] ?? null,
                    'extra_student_price' => $item['extraStudentPrice'] ?? null,
                    'total_price' => $total,
                    'payment_proof_file_id' => $proof->id,
                    'payment_submitted_at' => now(),
                    'status' => 'pending',
                    'is_demo' => $account['demo'],
                    'delivery_enabled' => ! $account['demo'] || app()->isLocal(),
                ]);
                Notification::payment($order, 'payment_submitted', 'Bukti pembayaran sudah diterima. Admin sedang memeriksa pesanan Anda. Tidak perlu transfer ulang.');

                return $order;
            });
        } catch (\Throwable $e) {
            $proof?->discard();
            throw $e;
        }
    }
}
