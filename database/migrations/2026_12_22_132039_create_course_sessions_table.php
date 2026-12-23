<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('course_package_id')->constrained('course_packages')->restrictOnDelete();
            $table->foreignId('mentor_id')->constrained('users')->restrictOnDelete();
            $table->integer('session_number');
            $table->string('title', 255)->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['course_package_id', 'session_number']);
            $table->index(['mentor_id', 'starts_at']);
        });
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE course_sessions ADD CHECK (ends_at > starts_at AND session_number > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('course_sessions');
    }
};
