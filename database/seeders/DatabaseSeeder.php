<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }
        if (! User::where('role', 'admin')->exists()) {
            if (User::exists()) {
                throw new \RuntimeException('Tetapkan satu admin terverifikasi secara eksplisit sebelum mengisi data contoh.');
            }
            $secret = bin2hex(random_bytes(14));
            User::factory()->create(['name' => 'Admin NAVA Study', 'email' => 'admin@nava.test', 'password' => $secret, 'role' => 'admin']);
            if (app()->isLocal()) {
                $this->command?->info("Admin lokal baru: admin@nava.test / $secret");
            }
        }
        $this->call(StudySeeder::class);
    }
}
