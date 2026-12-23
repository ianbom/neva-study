<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * @property int $id
 * @property string $original_name
 * @property string $disk
 * @property string $path
 * @property string $mime_type
 * @property string|null $extension
 * @property int $size_bytes
 */
#[Fillable(['original_name', 'disk', 'path', 'mime_type', 'extension', 'size_bytes'])]
class File extends Model
{
    /** @return array<string,string> */
    protected function casts(): array
    {
        return ['size_bytes' => 'integer'];
    }

    public static function store(UploadedFile $upload, string $disk): self
    {
        $path = $upload->storeAs($disk === 'public' ? 'catalog' : 'proofs', bin2hex(random_bytes(20)).'.'.$upload->extension(), $disk);
        if (! $path) {
            throw ValidationException::withMessages(['image' => 'Gagal menyimpan berkas.']);
        }
        try {
            return self::create([
                'disk' => $disk,
                'path' => $path,
                'original_name' => mb_substr($upload->getClientOriginalName(), 0, 255),
                'mime_type' => $upload->getMimeType(),
                'extension' => $upload->extension(),
                'size_bytes' => $upload->getSize(),
            ]);
        } catch (\Throwable $e) {
            Storage::disk($disk)->delete($path);
            throw $e;
        }
    }

    public function discard(): void
    {
        $this->delete();
        Storage::disk($this->disk)->delete($this->path);
    }

    public function url(): string
    {
        return $this->disk === 'public' ? asset('storage/'.$this->path) : route('admin.file', $this);
    }
}
