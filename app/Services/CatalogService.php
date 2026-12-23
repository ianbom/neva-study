<?php

namespace App\Services;

use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\DigitalProduct;
use App\Models\File;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CatalogService
{
    /** @param array<string,mixed> $data */
    public function save(string $kind, ?int $id, array $data): void
    {
        $file = isset($data['image']) ? File::store($data['image'], 'public') : null;
        try {
            DB::transaction(function () use ($kind, $id, $data, $file): void {
                $class = match ($kind) {
                    'mentor' => User::class,
                    'mata-pelajaran' => Subject::class,
                    'rekening-bank' => BankAccount::class,
                    'paket-belajar' => CoursePackage::class,
                    'produk-digital' => DigitalProduct::class,
                    default => abort(404),
                };
                $row = $id !== null ? $class::lockForUpdate()->findOrFail($id) : new $class;
                $row->is_active = (bool) $data['active'];
                if ($row instanceof BankAccount) {
                    $row->fill(['bank_name' => $data['name'], 'account_number' => $data['number'], 'account_holder' => $data['holder']]);
                    if ($id && $row->isDirty(['bank_name', 'account_number', 'account_holder']) && $row->orders()->exists()) {
                        throw ValidationException::withMessages(['number' => 'Rekening sudah digunakan untuk pesanan. Hanya status aktif yang bisa diubah.']);
                    }
                    $row->save();

                    return;
                }
                $row->name = $data['name'];
                if ($row instanceof User) {
                    abort_if($id && $row->role !== 'mentor', 403);
                    $row->role = 'mentor';
                    $row->email = $data['email'];
                    $row->phone = $data['phone'];
                    if ($row->isDirty('email')) {
                        $row->email_verified_at = null;
                    }
                    if (! empty($data['password'])) {
                        $row->password = $data['password'];
                    }
                } else {
                    $row->description = $data['description'] ?? null;
                    if ($row instanceof CoursePackage || $row instanceof DigitalProduct) {
                        $row->subject_id = $data['subject'] ?? null;
                        if ($row->subject_id && $row->isDirty('subject_id') && ! Subject::whereKey($row->subject_id)->where('is_active', true)->exists()) {
                            throw ValidationException::withMessages(['subject' => 'Pilih mata pelajaran aktif.']);
                        }
                        if ($row instanceof CoursePackage) {
                            $row->base_price = $data['price'];
                            $row->extra_student_price = $data['extra'];
                            $row->included_students = $data['included'];
                        } else {
                            $row->type = strtolower($data['format']);
                            $row->drive_url = $data['drive'];
                            $row->price = $data['price'];
                        }
                    }
                }
                if ($file || ($data['remove'] ?? false)) {
                    $row->setAttribute($row instanceof User ? 'photo_file_id' : 'image_file_id', $file?->id);
                }
                $row->save();
                if ($row instanceof CoursePackage) {
                    ScheduleService::replace($row, $data['sessions'] ?? null);
                }
            }, 3);
        } catch (\Throwable $e) {
            $file?->discard();
            throw $e;
        }
    }
}
