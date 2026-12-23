<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->foreignId('bank_account_id')->constrained('bank_accounts')->restrictOnDelete();
            $table->foreignId('course_package_id')->nullable()->constrained('course_packages')->restrictOnDelete();
            $table->foreignId('digital_product_id')->nullable()->constrained('digital_products')->restrictOnDelete();
            $table->string('customer_name', 255);
            $table->string('customer_email', 255);
            $table->string('customer_whatsapp', 20)->nullable();
            $table->string('item_name', 255);
            $table->integer('student_count')->nullable();
            $table->bigInteger('base_price');
            $table->integer('included_students')->nullable();
            $table->bigInteger('extra_student_price')->nullable();
            $table->bigInteger('total_price');
            $table->foreignId('payment_proof_file_id')->constrained('files')->restrictOnDelete();
            $table->foreignId('payment_receipt_file_id')->nullable()->constrained('files')->restrictOnDelete();
            $table->dateTime('payment_submitted_at');
            $table->enum('status', ['pending', 'paid', 'rejected', 'refund_pending', 'refunded'])->default('pending');
            $table->dateTime('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->string('access_code_hash', 64)->nullable()->unique();
            $table->text('access_code_encrypted')->nullable();
            $table->timestamps();
            $table->boolean('is_demo')->default(false);
            $table->index(['status', 'created_at']);
            $table->index('customer_email');
        });
        DB::statement("CREATE UNIQUE INDEX one_paid_order_per_package ON orders ((CASE WHEN status = 'paid' THEN course_package_id END))");
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE orders ADD CHECK (base_price >= 0 AND ((course_package_id IS NOT NULL AND digital_product_id IS NULL AND customer_whatsapp IS NOT NULL AND student_count IS NOT NULL AND student_count > 0 AND included_students IS NOT NULL AND included_students > 0 AND extra_student_price IS NOT NULL AND extra_student_price >= 0 AND total_price = base_price + GREATEST(0,student_count-included_students)*extra_student_price) OR (course_package_id IS NULL AND digital_product_id IS NOT NULL AND student_count IS NULL AND included_students IS NULL AND extra_student_price IS NULL AND total_price = base_price)))');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
