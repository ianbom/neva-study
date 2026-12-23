<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class RefundRequest extends StudyRequest
{
    /** @return array<string,mixed> */
    public function rules(): array
    {
        return [
            'reason' => 'required|string|max:2000',
            'time' => 'bail|required|string|date_format:Y-m-d\\TH:i',
            'image' => ['required', ...self::IMAGE_RULES],
            'amount' => 'bail|required|integer|min:1',
        ];
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return [
            'amount' => 'nominal refund',
            'time' => 'waktu transfer balik',
            'reason' => 'alasan refund',
            'image' => 'bukti transfer balik',
        ];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [...parent::messages(),
            'time.date_format' => 'Masukkan tanggal dan jam transfer balik yang valid dalam WIB.',
            'image.required' => 'Unggah bukti transfer balik sebelum menyelesaikan refund.',
            'amount.min' => 'Nominal refund minimal Rp1.',
        ];
    }
}
