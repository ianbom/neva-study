<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class OrderLookupRequest extends FormRequest
{
    public const ERROR = 'Pesanan belum bisa ditemukan. Periksa nomor pesanan dan WhatsApp yang dipakai saat memesan.';

    protected function prepareForValidation(): void
    {
        $number = $this->input('order_number');
        $whatsapp = $this->input('whatsapp');
        $this->merge([
            'order_number' => is_string($number) && strlen($number) <= 64
                ? strtoupper(preg_replace('/\s+/', '', $number) ?? '')
                : null,
            'whatsapp' => is_string($whatsapp) && strlen($whatsapp) <= 64
                ? preg_replace('/[\s().-]+/', '', $whatsapp)
                : null,
        ]);
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'order_number' => ['bail', 'required', 'string', 'regex:/^ORD-(?:[0-9]{4}|[0-9A-F]{16})$/D'],
            'whatsapp' => ['bail', 'required', 'string', 'regex:/^(?:0|\+?62)8[0-9]{8,11}$/D'],
        ];
    }

    protected function failedValidation(Validator $validator): never
    {
        throw new HttpResponseException(to_route('order-lookup.show')->withErrors(['lookup' => self::ERROR]));
    }
}
