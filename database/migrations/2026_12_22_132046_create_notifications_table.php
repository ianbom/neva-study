<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
            $table->foreignId('course_session_id')->nullable()->constrained('course_sessions')->restrictOnDelete();
            $table->enum('channel', ['whatsapp', 'email']);
            $table->enum('type', [
                'payment_approved',
                'payment_rejected',
                'schedule_reminder',
                'schedule_changed',
                'schedule_rejected',
                'refund_completed',
                'drive_invited',
            ]);
            $table->string('recipient', 255);
            $table->text('message_encrypted');
            $table->enum('status', ['pending', 'processing', 'sent', 'failed', 'cancelled'])->default('pending');
            $table->dateTime('scheduled_at');
            $table->dateTime('sent_at')->nullable();
            $table->string('provider', 50)->nullable();
            $table->string('provider_message_id', 255)->nullable();
            $table->string('deduplication_key', 255)->unique();
            $table->integer('attempts')->default(0);
            $table->text('error_message')->nullable();
            $table->timestamps();
            $table->index(['status', 'scheduled_at']);
            $table->index(['order_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
