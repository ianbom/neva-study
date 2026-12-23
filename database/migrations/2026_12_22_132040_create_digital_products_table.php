<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digital_products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->restrictOnDelete();
            $table->string('name', 255);
            $table->text('description')->nullable();
            $table->enum('type', ['video', 'pdf']);
            $table->foreignId('image_file_id')->nullable()->constrained('files')->restrictOnDelete();
            $table->bigInteger('price');
            $table->text('drive_url');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE digital_products ADD CHECK (price >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_products');
    }
};
