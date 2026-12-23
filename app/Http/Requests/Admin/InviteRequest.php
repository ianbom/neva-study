<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class InviteRequest extends StudyRequest
{
    /** @return array<string,string> */
    public function rules(): array
    {
        return ['email' => 'prohibited', 'invited_email' => 'prohibited', 'invited_at' => 'prohibited'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return ['prohibited' => 'Alamat penerima dan waktu undangan ditentukan dari pesanan dan waktu server.'];
    }
}
