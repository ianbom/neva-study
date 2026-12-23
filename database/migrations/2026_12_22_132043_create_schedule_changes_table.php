<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedule_changes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('course_session_id')->constrained('course_sessions')->restrictOnDelete();
            $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
            $table->dateTime('old_starts_at');
            $table->dateTime('old_ends_at');
            $table->foreignId('old_mentor_id')->constrained('users')->restrictOnDelete();
            $table->dateTime('new_starts_at');
            $table->dateTime('new_ends_at');
            $table->foreignId('new_mentor_id')->constrained('users')->restrictOnDelete();
            $table->text('reason');
            $table->boolean('initiated_by_admin');
            $table->enum('status', ['pending', 'approved', 'rejected', 'cancelled'])->default('pending');
            $table->dateTime('reviewed_at')->nullable();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
            $table->index(['course_session_id', 'status']);
            $table->index(['status', 'created_at']);
        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE schedule_changes ADD CHECK (new_ends_at > new_starts_at AND old_ends_at > old_starts_at)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('schedule_changes');
    }
};
