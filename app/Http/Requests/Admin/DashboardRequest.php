<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\StudyRequest;
use Illuminate\Validation\Rule;

class DashboardRequest extends StudyRequest
{
    protected $redirectRoute = 'dashboard';

    /** @return array<string,mixed> */
    public function rules(): array
    {
        $numericId = in_array($this->input('page'), ['notifikasi', 'paket-belajar', 'produk-digital'], true);

        return [
            'page' => 'nullable|string|in:mata-pelajaran,mentor,rekening-bank,paket-belajar,jadwal-belajar,perubahan-jadwal,produk-digital,akses-drive,pesanan,verifikasi-pembayaran,refund,pelajar,notifikasi',
            'action' => [
                'nullable',
                Rule::in(in_array($this->input('page'), ['paket-belajar', 'produk-digital'], true) ? ['create', 'edit'] : []),
            ],
            'id' => [
                'bail',
                'required_if:action,edit',
                'nullable',
                ...($numericId ? ['integer', 'min:1'] : ['string', 'max:40', 'regex:/^[A-Za-z0-9_-]+$/']),
            ],
            'q' => 'nullable|string|max:255',
            'p' => 'bail|nullable|integer|min:1|max:1000000',
            'size' => 'nullable|integer|in:8,10,16,24',
            'dir' => 'nullable|in:asc,desc',
            'sort' => 'nullable|string|in:Paket,Produk,Mata pelajaran,Status,Harga,Jenis,Penjualan,Harga dasar,Peserta dasar,Biaya tambahan,Pertemuan,Tanggal,Waktu,Mentor,Pemesan,Semula,Usulan,Diajukan,Jadwal',
            'filter' => 'nullable|string|in:Semua,Aktif,Nonaktif,Menunggu,Disetujui,Ditolak,Dibatalkan,Menunggu verifikasi,Lunas,Menunggu refund,Dikembalikan,Pembeli kursus,Pembeli digital,Belum lunas,Menunggu undangan,Sudah diundang,Terkirim,Terjadwal,Diproses,Gagal',
            'channel' => 'nullable|in:WhatsApp,Email',
            'view' => 'nullable|in:Tabel,Kalender',
            'month' => 'nullable|date_format:Y-m',
            'date' => 'nullable|date_format:Y-m-d',
            'paket' => 'bail|nullable|integer|min:1|exists:course_packages,id',
            'mentor' => 'bail|nullable|integer|min:1|exists:users,id,role,mentor',
        ];
    }

    /** @return array<string,string> */
    public function attributes(): array
    {
        return [
            'page' => 'halaman admin',
            'action' => 'tindakan',
            'id' => 'ID data',
            'q' => 'kata pencarian',
            'p' => 'nomor halaman',
            'size' => 'jumlah baris',
            'dir' => 'arah pengurutan',
            'sort' => 'kolom pengurutan',
            'channel' => 'kanal pesan',
            'view' => 'tampilan jadwal',
            'month' => 'bulan',
            'date' => 'tanggal',
        ];
    }

    /** @return array<string,string> */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'p.max' => 'Nomor halaman maksimal 1.000.000.',
            'id.required_if' => 'Pilih data yang ingin diedit.',
            'id.regex' => 'Nomor pesanan tidak valid.',
            'month.date_format' => 'Gunakan bulan yang valid dalam format YYYY-MM.',
            'date.date_format' => 'Gunakan tanggal yang valid dalam format YYYY-MM-DD.',
        ];
    }
}
