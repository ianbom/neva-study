<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TYPES = ['payment_approved', 'payment_rejected', 'schedule_reminder', 'schedule_changed', 'schedule_rejected', 'refund_completed', 'drive_invited'];

    public function up(): void
    {
        $this->changeTypes([...self::TYPES, 'payment_submitted']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::table('notifications')->where('type', 'payment_submitted')->exists()) {
            throw new RuntimeException('Riwayat bukti masuk masih digunakan. Migrasi tidak dapat dibatalkan tanpa kehilangan data.');
        }
        $this->changeTypes(self::TYPES);
    }

    /** @param list<string> $types */
    private function changeTypes(array $types): void
    {
        Schema::table('notifications', function (Blueprint $table) use ($types): void {
            $table->enum('type', $types)->change();
            if (DB::getDriverName() === 'sqlite') {
                $table->enum('channel', ['whatsapp', 'email'])->change();
                $table->enum('status', ['pending', 'processing', 'sent', 'failed', 'cancelled'])->default('pending')->change();
            }
        });
    }
};
