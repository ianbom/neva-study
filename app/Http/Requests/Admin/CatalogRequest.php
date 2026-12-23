<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class CatalogRequest extends StudyRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower($this->input('email'))]);
        }
    }

    /** @return array<string,mixed> */
    public function rules(): array
    {
        $id = (int) $this->route('id');
        $common = [
            'name' => 'required|string|max:255',
            'active' => 'required|boolean',
            'image' => ['nullable', ...self::IMAGE_RULES],
            'remove' => 'boolean',
            'description' => 'nullable|string|max:10000',
        ];
        $price = 'bail|required|integer|min:0|max:999999999999';

        return array_replace($common, match ($this->route('kind')) {
            'mata-pelajaran' => ['name' => ['bail', 'required', 'string', 'max:150', Rule::unique('subjects')->ignore($id)]],
            'mentor' => [
                'email' => ['bail', 'required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($id)],
                'password_confirmation' => 'bail|nullable|string|required_with:password',
                'phone' => ['bail', 'required', 'string', 'regex:/^\\+?[0-9]{8,15}$/'],
                'password' => [
                    'bail', $id ? 'nullable' : 'required', 'required_with:password_confirmation',
                    'string',
                    'min:8',
                    'max:128',
                    'confirmed',
                    Password::defaults(),
                ],
            ],
            'rekening-bank' => [
                'image' => 'prohibited',
                'name' => 'required|string|max:100',
                'number' => [
                    'bail', 'required',
                    'string',
                    'regex:/^[0-9]{1,50}$/',
                    Rule::unique('bank_accounts', 'account_number')->where('bank_name', is_string($this->input('name')) ? $this->input('name') : '')->ignore($id),
                ],
                'holder' => 'required|string|max:255',
            ],
            'produk-digital' => [
                'price' => $price,
                'subject' => 'bail|nullable|integer|min:1|exists:subjects,id',
                'drive' => ['bail', 'required', 'string', 'url:https', 'max:2048', 'regex:~^https://drive\\.google\\.com/[^\\s]+$~'],
                'format' => 'required|in:PDF,Video',
            ],
            'paket-belajar' => [
                'image' => 'missing',
                'remove' => 'missing',
                'price' => $price,
                'subject' => 'bail|required|integer|min:1|exists:subjects,id',
                'included' => 'bail|required|integer|between:1,9999',
                'extra' => $price,
                'sessions' => ['bail', $id ? 'sometimes' : 'required', 'array', 'list', 'min:1', 'max:100'],
                'sessions.*' => 'array:title,mentor,date,start,end,notes',
                ...SessionRequest::fields('sessions.*.'),
            ],
            default => abort(404),
        });
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return [
            'name' => match ($this->route('kind')) {
                'mentor' => 'nama mentor',
                'rekening-bank' => 'nama bank',
                'mata-pelajaran' => 'nama mata pelajaran',
                'produk-digital' => 'nama produk',
                default => 'nama paket',
            },
            'active' => 'status aktif',
            'image' => 'gambar',
            'remove' => 'pilihan hapus gambar',
            'description' => 'deskripsi',
            'phone' => 'nomor WhatsApp',
            'password' => 'kata sandi',
            'holder' => 'nama pemilik rekening',
            'number' => 'nomor rekening',
            'subject' => 'mata pelajaran',
            'price' => 'harga',
            'drive' => 'tautan Google Drive',
            'format' => 'jenis produk',
            'included' => 'jumlah peserta dasar',
            'extra' => 'biaya tambahan per peserta',
            'sessions' => 'daftar pertemuan',
            ...SessionRequest::labels('sessions.*.'),
        ];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'image.missing' => 'Ubah gambar paket melalui menu Mata Pelajaran.',
            'remove.missing' => 'Hapus gambar paket melalui menu Mata Pelajaran.',
            'price.max' => 'Harga maksimal Rp999.999.999.999.',
            'extra.max' => 'Biaya tambahan per peserta maksimal Rp999.999.999.999.',
            ...SessionRequest::errors('sessions.*.'),
            'password.required_with' => 'Isi kata sandi baru jika kolom konfirmasi diisi.',
            'password_confirmation.required_with' => 'Ulangi kata sandi di kolom konfirmasi.',
            'password_confirmation.string' => 'Konfirmasi kata sandi harus berupa teks.',
            'number.regex' => 'Nomor rekening harus terdiri dari 1 sampai 50 digit tanpa spasi.',
            'number.unique' => 'Nomor rekening sudah terdaftar pada bank ini.',
            'phone.regex' => 'Nomor WhatsApp harus terdiri dari 8 sampai 15 digit, dengan tanda + opsional di awal.',
            'drive.url' => 'Masukkan tautan HTTPS Google Drive yang valid.',
            'drive.regex' => 'Tautan harus diawali https://drive.google.com/ dan memuat lokasi materi.',
            'format.in' => 'Pilih format Video atau PDF.',
            'sessions.required' => 'Tambahkan minimal satu pertemuan.',
            'sessions.array' => 'Daftar pertemuan harus berupa kumpulan sesi.',
            'sessions.list' => 'Urutan pertemuan harus berurutan tanpa jeda.',
            'sessions.min' => 'Tambahkan minimal satu pertemuan.',
            'sessions.max' => 'Satu paket maksimal berisi 100 pertemuan.',
            'sessions.*.array' => 'Data sesi ke-:position tidak valid. Periksa kembali isian pertemuan.',
        ];
    }
}
