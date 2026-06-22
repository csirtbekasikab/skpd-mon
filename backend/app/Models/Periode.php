<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Periode extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'tahun',
        'nama',
        'deskripsi',
        'status',
        'tanggal_mulai_saq',
        'tanggal_selesai_saq',
        'tanggal_mulai_verifikasi',
        'tanggal_selesai_verifikasi',
        'tanggal_mulai_visitasi',
        'tanggal_selesai_visitasi',
        'tanggal_mulai_penilaian',
        'tanggal_selesai_penilaian',
    ];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'tanggal_mulai_saq' => 'date',
            'tanggal_selesai_saq' => 'date',
            'tanggal_mulai_verifikasi' => 'date',
            'tanggal_selesai_verifikasi' => 'date',
            'tanggal_mulai_visitasi' => 'date',
            'tanggal_selesai_visitasi' => 'date',
            'tanggal_mulai_penilaian' => 'date',
            'tanggal_selesai_penilaian' => 'date',
        ];
    }

    public function scopeAktif($query)
    {
        return $query->where('status', 'aktif');
    }

    // ── Relationships ───────────────────────────────────────

    public function indikators(): HasMany
    {
        return $this->hasMany(Indikator::class);
    }

    public function saqs(): HasMany
    {
        return $this->hasMany(Saq::class);
    }

    public function jadwals(): HasMany
    {
        return $this->hasMany(Jadwal::class);
    }

    public function nilais(): HasMany
    {
        return $this->hasMany(Nilai::class);
    }

    public function visitasis(): HasMany
    {
        return $this->hasMany(Visitasi::class);
    }

    public function skDocuments(): HasMany
    {
        return $this->hasMany(SkDocument::class);
    }
}
