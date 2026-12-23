<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class RetryNotificationRequest extends StudyRequest
{
    /** @return array<string,string> */
    public function rules(): array
    {
        return ['recipient' => 'prohibited', 'channel' => 'prohibited', 'message' => 'prohibited', 'status' => 'prohibited'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return ['prohibited' => 'Pengiriman ulang harus memakai penerima, kanal, dan isi pesan asli.'];
    }
}
