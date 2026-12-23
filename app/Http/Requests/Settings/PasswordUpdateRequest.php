<?php

namespace App\Http\Requests\Settings;

use App\Concerns\PasswordValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PasswordUpdateRequest extends FormRequest
{
    use PasswordValidationRules;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'current_password' => $this->currentPasswordRules(),
            'password' => $this->passwordRules(),
        ];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [
            'current_password.required' => 'Masukkan kata sandi saat ini.',
            'current_password.string' => 'Kata sandi saat ini harus berupa teks.',
            'current_password.current_password' => 'Kata sandi saat ini tidak sesuai.',
            'password.required' => 'Masukkan kata sandi baru.',
            'password.string' => 'Kata sandi baru harus berupa teks.',
            'password.min' => 'Kata sandi baru minimal :min karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
            'password.letters' => 'Kata sandi baru harus memuat huruf.',
            'password.mixed' => 'Gunakan huruf besar dan kecil pada kata sandi baru.',
            'password.numbers' => 'Kata sandi baru harus memuat angka.',
            'password.symbols' => 'Kata sandi baru harus memuat simbol.',
            'password.uncompromised' => 'Kata sandi ini pernah bocor. Gunakan kata sandi lain.',
        ];
    }
}
