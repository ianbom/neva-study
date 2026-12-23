<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('refunds', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained('orders')->restrictOnDelete();
            $table->bigInteger('amount');
            $table->text('reason');
            $table->foreignId('refund_proof_file_id')->constrained('files')->restrictOnDelete();
            $table->dateTime('refunded_at');
            $table->timestamps();

        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE refunds ADD CHECK (amount > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('refunds');
    }
};
