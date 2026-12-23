<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('files', function (Blueprint $table): void {
            $table->id();
            $table->string('original_name', 255);
            $table->string('disk', 50);
            $table->string('path', 512);
            $table->string('mime_type', 127);
            $table->string('extension', 20)->nullable();
            $table->bigInteger('size_bytes');
            $table->timestamps();
            $table->unique(['disk', 'path']);
        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE files ADD CHECK (size_bytes >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('files');
    }
};
