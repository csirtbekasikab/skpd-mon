<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NilaiDetail extends Model
{
    use HasUuids;

    protected $fillable = [
        'nilai_id',
        'indikator_id',
        'skor',
        'skor_saq',
        'skor_verifikasi',
        'skor_visitasi',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'skor' => 'decimal:2',
            'skor_saq' => 'decimal:2',
            'skor_verifikasi' => 'decimal:2',
            'skor_visitasi' => 'decimal:2',
        ];
    }

    public function nilai(): BelongsTo
    {
        return $this->belongsTo(Nilai::class);
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(Indikator::class);
    }
}
