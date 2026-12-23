<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;

class SessionRequest extends StudyRequest
{
    /** @return array<string,string> */
    public static function fields(string $prefix = ''): array
    {
        return [
            $prefix.'title' => 'required|string|max:255',
            $prefix.'mentor' => 'bail|required|integer|min:1|exists:users,id,role,mentor,is_active,1',
            $prefix.'date' => 'bail|required|string|date_format:Y-m-d',
            $prefix.'start' => 'bail|required|string|date_format:H:i',
            $prefix.'end' => 'bail|required|string|date_format:H:i|after:'.$prefix.'start',
            $prefix.'notes' => 'nullable|string|max:4000',
        ];
    }

    /** @return array<string,string> */
    public static function labels(string $prefix = ''): array
    {
        $suffix = $prefix ? ' sesi ke-:position' : '';

        return [
            $prefix.'title' => 'nama pertemuan'.$suffix,
            $prefix.'mentor' => 'mentor'.$suffix,
            $prefix.'date' => 'tanggal'.$suffix,
            $prefix.'start' => 'jam mulai'.$suffix,
            $prefix.'end' => 'jam selesai'.$suffix,
            $prefix.'notes' => 'catatan'.$suffix,
        ];
    }

    /** @return array<string,string> */
    public static function errors(string $prefix = ''): array
    {
        return [
            $prefix.'mentor.exists' => ':Attribute tidak ditemukan atau tidak aktif. Pilih mentor aktif.',
            $prefix.'date.date_format' => ':Attribute tidak valid. Gunakan format YYYY-MM-DD.',
            $prefix.'start.date_format' => ':Attribute harus menggunakan format 24 jam, misalnya 09:00.',
            $prefix.'end.date_format' => ':Attribute harus menggunakan format 24 jam, misalnya 10:30.',
            $prefix.'end.after' => ':Attribute harus setelah jam mulai.',
        ];
    }

    /** @return array<string,string> */
    public function rules(): array
    {
        return [...self::fields(), 'reason' => 'required|string|max:2000', 'original' => 'bail|required|string|regex:/^[a-f0-9]{64}$/'];
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return [...self::labels(), 'reason' => 'alasan perubahan jadwal', 'original' => 'versi jadwal'];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            ...self::errors(),
            'original.regex' => 'Versi jadwal tidak valid. Muat ulang halaman dan coba lagi.',
        ];
    }
}
