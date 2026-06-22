<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SkDocument extends Model
{
    use HasUuids;

    protected $fillable = [
        'periode_id',
        'nomor_sk',
        'judul',
        'deskripsi',
        'file_path',
        'tipe_dokumen',
        'tanggal_terbit',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_terbit' => 'date',
        ];
    }

    public function periode(): BelongsTo
    {
        return $this->belongsTo(Periode::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
