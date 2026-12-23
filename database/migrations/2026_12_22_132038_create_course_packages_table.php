<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_packages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('subject_id')->constrained('subjects')->restrictOnDelete();
            $table->string('name', 255);
            $table->text('description')->nullable();
            $table->foreignId('image_file_id')->nullable()->constrained('files')->restrictOnDelete();
            $table->bigInteger('base_price');
            $table->integer('included_students');
            $table->bigInteger('extra_student_price');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE course_packages ADD CHECK (base_price >= 0 AND included_students > 0 AND extra_student_price >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('course_packages');
    }
};
