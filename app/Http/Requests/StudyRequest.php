<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

abstract class StudyRequest extends FormRequest
{
    protected const IMAGE_RULES = [
        'bail', 'file', 'max:5120', 'image', 'mimes:jpg,jpeg,png,webp', 'dimensions:min_width=1,min_height=1',
    ];

    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [
            'required' => ':Attribute wajib diisi.',
            'string' => ':Attribute harus berupa teks.',
            'boolean' => ':Attribute harus bernilai aktif atau nonaktif.',
            'in' => 'Pilihan :attribute tidak valid.',
            'integer' => ':Attribute harus berupa bilangan bulat.',
            'min' => ':Attribute minimal :min.',
            'max' => ':Attribute maksimal :max karakter.',
            'between' => ':Attribute harus antara :min dan :max.',
            'date_format' => 'Format :attribute harus :format.',
            'email.email' => 'Masukkan alamat email yang valid.',
            'unique' => ':Attribute sudah digunakan.',
            'exists' => ':Attribute tidak ditemukan.',
            'image.file' => 'Unggah berkas gambar dari perangkat Anda.',
            'image.uploaded' => 'Unggahan gagal. Periksa ukuran berkas dan coba lagi.',
            'image.image' => 'Pilih gambar JPG, PNG, atau WebP yang valid.',
            'image.mimes' => 'Gambar harus berformat JPG, PNG, atau WebP.',
            'image.dimensions' => 'Gambar rusak atau dimensinya tidak terbaca. Pilih gambar lain.',
            'image.max' => 'Ukuran gambar maksimal 5 MB.',
            'image.prohibited' => 'Rekening bank tidak menerima unggahan gambar.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            'password.min' => 'Kata sandi minimal :min karakter.',
            'password.letters' => 'Kata sandi harus memuat huruf.',
            'password.mixed' => 'Gunakan huruf besar dan kecil pada kata sandi.',
            'password.numbers' => 'Kata sandi harus memuat angka.',
            'password.symbols' => 'Kata sandi harus memuat simbol.',
            'password.uncompromised' => 'Kata sandi ini pernah bocor. Gunakan kata sandi lain.',
        ];
    }
}
