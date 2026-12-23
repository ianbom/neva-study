<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class ProofRequest extends StudyRequest
{
    /** @return array<string,string> */
    public function rules(): array
    {
        return ['path' => 'prohibited', 'disk' => 'prohibited'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return ['prohibited' => 'Lokasi bukti transfer ditentukan oleh server. Buka bukti melalui detail pesanan.'];
    }
}
