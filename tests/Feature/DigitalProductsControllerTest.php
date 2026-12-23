<?php

use App\Models\DigitalProduct;
use App\Models\File;
use App\Models\Subject;
use Inertia\Testing\AssertableInertia as Assert;

test('public catalog only shows available digital products and never exposes private files or drive links', function () {
    $subject = Subject::create(['name' => 'Statistika', 'is_active' => true]);
    $hidden = Subject::create(['name' => 'Kimia', 'is_active' => false]);
    $image = fn (string $disk) => File::create([
        'disk' => $disk, 'path' => $disk.'/cover.png',
        'original_name' => 'cover.png', 'mime_type' => 'image/png', 'size_bytes' => 80,
    ]);
    $attributes = [
        'name' => 'Modul Statistika', 'subject_id' => $subject->id,
        'image_file_id' => $image('public')->id, 'price' => 49000, 'type' => 'pdf',
        'drive_url' => 'https://drive.google.com/secret', 'is_active' => true,
    ];
    $pdf = DigitalProduct::create($attributes);
    DigitalProduct::create(['is_active' => false] + $attributes);
    DigitalProduct::create(['subject_id' => $hidden->id] + $attributes);
    $video = DigitalProduct::create([
        'name' => 'Video pengantar', 'type' => 'video', 'subject_id' => null,
        'image_file_id' => $image('local')->id,
    ] + $attributes);

    $this->get('/digital-products')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('digital-products')
        ->where('products', [
            ['id' => $pdf->id, 'name' => 'Modul Statistika', 'description' => null, 'subject' => 'Statistika', 'type' => 'pdf', 'price' => 49000, 'imageUrl' => asset('storage/public/cover.png')],
            ['id' => $video->id, 'name' => 'Video pengantar', 'description' => null, 'subject' => null, 'type' => 'video', 'price' => 49000, 'imageUrl' => null],
        ]));
});
