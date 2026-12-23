<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class DecideScheduleRequest extends StudyRequest
{
    /** @return array<string,string> */
    public function rules(): array
    {
        return ['decision' => 'bail|required|string|in:approved,rejected', 'note' => 'required_if:decision,rejected|nullable|string|max:2000'];
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return ['decision' => 'keputusan perubahan jadwal', 'note' => 'catatan admin'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [...parent::messages(), 'note.required_if' => 'Tuliskan alasan penolakan perubahan jadwal.', 'decision.in' => 'Pilih setujui atau tolak perubahan jadwal.'];
    }
}
