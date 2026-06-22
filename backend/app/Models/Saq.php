<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Saq extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'periode_id',
        'perangkat_daerah_id',
        'submitted_by',
        'status',
        'submitted_at',
        'verified_at',
        'catatan',
        'progress_persen',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
            'progress_persen' => 'decimal:2',
        ];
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

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(SaqAnswer::class);
    }

    public function buktiDukungs(): HasMany
    {
        return $this->hasMany(BuktiDukung::class);
    }

    public function verifikasis(): HasMany
    {
        return $this->hasMany(Verifikasi::class);
    }

    public function klarifikasis(): HasMany
    {
        return $this->hasMany(Klarifikasi::class);
    }

    public function nilai(): HasOne
    {
        return $this->hasOne(Nilai::class);
    }

    // ── Helpers ─────────────────────────────────────────────

    public function calculateProgress(): float
    {
        $totalIndikators = $this->periode->indikators()->count();
        if ($totalIndikators === 0) return 0;

        $answeredCount = $this->answers()->whereNotNull('jawaban')->count();
        return round(($answeredCount / $totalIndikators) * 100, 2);
    }

    public function updateProgress(): void
    {
        $this->update(['progress_persen' => $this->calculateProgress()]);
    }
}
