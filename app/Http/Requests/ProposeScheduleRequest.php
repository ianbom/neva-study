<?php

namespace App\Http\Requests;

class ProposeScheduleRequest extends StudyRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, string> */
    public function rules(): array
    {
        return [
            'original' => 'required|string|size:64',
            'date' => 'required|date_format:Y-m-d',
            'start' => 'required|date_format:H:i',
            'reason' => 'required|string|max:2000',
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['original' => 'versi jadwal', 'date' => 'tanggal baru', 'start' => 'jam mulai', 'reason' => 'alasan perubahan'];
    }
}
