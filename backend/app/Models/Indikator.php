<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Indikator extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'periode_id',
        'kode',
        'nama',
        'deskripsi',
        'standar_bukti',
        'kategori',
        'kategori_badan',
        'bobot',
        'skor_maksimal',
        'urutan',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'bobot' => 'decimal:2',
            'skor_maksimal' => 'integer',
            'urutan' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function periode(): BelongsTo
    {
        return $this->belongsTo(Periode::class);
    }

    public function saqAnswers(): HasMany
    {
        return $this->hasMany(SaqAnswer::class);
    }

    public function buktiDukungs(): HasMany
    {
        return $this->hasMany(BuktiDukung::class);
    }

    public function nilaiDetails(): HasMany
    {
        return $this->hasMany(NilaiDetail::class);
    }
}
