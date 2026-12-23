<?php

namespace App\Http\Requests;

class StoreCheckoutRequest extends StudyRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('whatsapp'))) {
            $this->merge(['whatsapp' => preg_replace('/[\s()\-]/', '', $this->input('whatsapp'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $digital = $this->routeIs('checkout.product.store');

        return [
            'token' => ['bail', 'required', 'string', 'regex:/^[a-f0-9]{32}$/D'],
            'name' => 'bail|required|string|max:255',
            'email' => 'bail|required|string|email|max:255',
            'whatsapp' => ['bail', 'required', 'string', 'regex:/^(?:0|\+?62)8[0-9]{8,11}$/D'],
            'students' => $digital ? 'missing' : 'bail|required|integer|between:1,9999',
            'course_package_id' => 'missing',
            'digital_product_id' => 'missing',
            'bank_account_id' => 'bail|required|integer|min:1',
            'image' => ['required', ...self::IMAGE_RULES],
            'price' => 'missing',
            'base_price' => 'missing',
            'extra_student_price' => 'missing',
            'included_students' => 'missing',
            'total' => 'missing',
            'total_price' => 'missing',
            'status' => 'missing',
            'is_demo' => 'missing',
            'delivery_enabled' => 'missing',
            'role' => 'missing',
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'name' => 'nama lengkap',
            'email' => 'alamat email',
            'whatsapp' => 'nomor WhatsApp',
            'students' => 'jumlah pelajar',
            'bank_account_id' => 'rekening tujuan',
            'image' => 'bukti transfer',
            'token' => 'identitas formulir',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'token.regex' => 'Formulir tidak valid. Jika sudah transfer, simpan bukti dan hubungi admin.',
            'whatsapp.required' => 'Masukkan nomor WhatsApp untuk menerima pemberitahuan pesanan.',
            'whatsapp.regex' => 'Masukkan nomor WhatsApp Indonesia, misalnya 081234567890.',
            'students.between' => 'Jumlah pelajar harus antara 1 dan 9.999 orang.',
            'bank_account_id.required' => 'Pilih rekening tujuan transfer.',
            'image.required' => 'Unggah bukti transfer untuk diperiksa admin.',
            'missing' => 'Nilai ini ditentukan oleh sistem dan tidak boleh dikirim.',
        ];
    }
}
