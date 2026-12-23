<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->enum('role', ['admin', 'mentor'])->default('mentor');
            $table->string('phone', 20)->nullable();
            $table->foreignId('photo_file_id')->nullable()->constrained('files')->restrictOnDelete();
            $table->boolean('is_active')->default(false);

        });
        DB::statement("CREATE UNIQUE INDEX one_admin_account ON users ((CASE WHEN role = 'admin' THEN 1 END))");
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique('one_admin_account');
            $table->dropConstrainedForeignId('photo_file_id');
            $table->dropColumn(['role', 'phone', 'is_active']);
        });
    }
};
