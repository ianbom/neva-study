<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class ReviewPaymentRequest extends StudyRequest
{
    /** @return array<string,string> */
    public function rules(): array
    {
        return [
            'decision' => 'bail|required|string|in:approve,reject,duplicate,refund',
            'confirmed' => 'exclude_if:decision,reject|accepted',
            'reason' => 'exclude_unless:decision,reject|required|string|max:2000',
        ];
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return ['decision' => 'keputusan pembayaran', 'reason' => 'alasan penolakan pembayaran'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [...parent::messages(),
            'decision.in' => 'Pilih setujui, tolak, refund produk digital atau konfirmasi transfer kedua.',
            'confirmed.accepted' => 'Centang konfirmasi setelah memeriksa mutasi rekening.',
            'reason.required' => 'Tuliskan alasan penolakan pembayaran.',
        ];
    }
}
