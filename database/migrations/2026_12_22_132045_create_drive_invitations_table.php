<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drive_invitations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained('orders')->restrictOnDelete();
            $table->string('invited_email', 255);
            $table->dateTime('invited_at');
            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drive_invitations');
    }
};
