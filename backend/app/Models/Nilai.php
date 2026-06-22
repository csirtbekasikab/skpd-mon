<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Nilai extends Model
{
    use HasUuids;

    protected $fillable = [
        'periode_id',
        'perangkat_daerah_id',
        'saq_id',
        'dinilai_oleh',
        'skor_total',
        'kategori',
        'peringkat',
        'rekomendasi',
        'catatan_kelemahan',
        'is_published',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'skor_total' => 'decimal:2',
            'peringkat' => 'integer',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * Get kategori label in Indonesian
     */
    public function getKategoriLabelAttribute(): string
    {
        return match ($this->kategori) {
            'sangat_informatif' => 'Sangat Informatif',
            'informatif' => 'Informatif',
            'cukup_informatif' => 'Cukup Informatif',
            'kurang_informatif' => 'Kurang Informatif',
            'tidak_informatif' => 'Tidak Informatif',
            default => '-',
        };
    }

    /**
     * Auto-categorize based on skor_total
     */
    public static function determineKategori(float $skor): string
    {
        return match (true) {
            $skor >= 90 => 'sangat_informatif',
            $skor >= 70 => 'informatif',
            $skor >= 50 => 'cukup_informatif',
            $skor >= 30 => 'kurang_informatif',
            default => 'tidak_informatif',
        };
    }

    // ── Relationships ───────────────────────────────────────

    public function periode(): BelongsTo
    {
        return $this->belongsTo(Periode::class);
    }

    public function perangkatDaerah(): BelongsTo
    {
        return $this->belongsTo(PerangkatDaerah::class);
    }

    public function saq(): BelongsTo
    {
        return $this->belongsTo(Saq::class);
    }

    public function dinilaiOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dinilai_oleh');
    }

    public function details(): HasMany
    {
        return $this->hasMany(NilaiDetail::class);
    }

    public function rencanaPerbaikans(): HasMany
    {
        return $this->hasMany(RencanaPerbaikan::class);
    }
}
