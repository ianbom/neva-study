<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations;

/**
 * @property int $id
 * @property string $order_number
 * @property int $bank_account_id
 * @property int|null $course_package_id
 * @property int|null $digital_product_id
 * @property string $customer_name
 * @property string $customer_email
 * @property string|null $customer_whatsapp
 * @property string $item_name
 * @property int|null $student_count
 * @property int $base_price
 * @property int|null $included_students
 * @property int|null $extra_student_price
 * @property int $total_price
 * @property int $payment_proof_file_id
 * @property CarbonImmutable $payment_submitted_at
 * @property string $status
 * @property CarbonImmutable|null $reviewed_at
 * @property string|null $rejection_reason
 * @property string|null $access_code_hash
 * @property string|null $access_code_encrypted
 * @property bool $is_demo
 * @property bool $delivery_enabled
 * @property int|null $payment_receipt_file_id
 */
#[Fillable([
    'order_number',
    'bank_account_id',
    'course_package_id',
    'digital_product_id',
    'customer_name',
    'customer_email',
    'customer_whatsapp',
    'item_name',
    'student_count',
    'base_price',
    'included_students',
    'extra_student_price',
    'total_price',
    'payment_proof_file_id',
    'payment_submitted_at',
    'status',
    'reviewed_at',
    'rejection_reason',
    'access_code_hash',
    'access_code_encrypted',
    'is_demo',
    'delivery_enabled',
])]
class Order extends Model
{
    protected $hidden = ['access_code_hash', 'access_code_encrypted', 'message_encrypted'];

    /** @return array<string,string> */
    protected function casts(): array
    {
        return [
            'bank_account_id' => 'integer',
            'course_package_id' => 'integer',
            'digital_product_id' => 'integer',
            'student_count' => 'integer',
            'base_price' => 'integer',
            'included_students' => 'integer',
            'extra_student_price' => 'integer',
            'total_price' => 'integer',
            'payment_proof_file_id' => 'integer',
            'payment_submitted_at' => 'immutable_datetime',
            'reviewed_at' => 'immutable_datetime',
            'access_code_encrypted' => 'encrypted',
            'is_demo' => 'boolean',
            'delivery_enabled' => 'boolean',
        ];
    }

    /** @return Relations\HasOne<Refund,$this> */
    public function refund(): Relations\HasOne
    {
        return $this->hasOne(Refund::class);
    }

    /** @return Relations\HasOne<DriveInvitation,$this> */
    public function invitation(): Relations\HasOne
    {
        return $this->hasOne(DriveInvitation::class);
    }

    /** @return Relations\BelongsTo<BankAccount,$this> */
    public function bankAccount(): Relations\BelongsTo
    {
        return $this->belongsTo(BankAccount::class, 'bank_account_id');
    }

    /** @return Relations\BelongsTo<CoursePackage,$this> */
    public function coursePackage(): Relations\BelongsTo
    {
        return $this->belongsTo(CoursePackage::class, 'course_package_id');
    }

    /** @return Relations\BelongsTo<DigitalProduct,$this> */
    public function digitalProduct(): Relations\BelongsTo
    {
        return $this->belongsTo(DigitalProduct::class, 'digital_product_id');
    }

    /** @return Relations\BelongsTo<File,$this> */
    public function paymentReceiptFile(): Relations\BelongsTo
    {
        return $this->belongsTo(File::class, 'payment_receipt_file_id');
    }

    /** @return Relations\BelongsTo<File,$this> */
    public function paymentProofFile(): Relations\BelongsTo
    {
        return $this->belongsTo(File::class, 'payment_proof_file_id');
    }

    public static function total(int $base, int $students, int $included, int $extra): int
    {
        if ($students < 1) {
            throw new \InvalidArgumentException('Jumlah peserta minimal satu.');
        }

        return $base + max(0, $students - $included) * $extra;
    }
}
