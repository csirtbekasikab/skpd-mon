<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Visitasi extends Model
{
    use HasUuids;

    protected $fillable = [
        'periode_id',
        'perangkat_daerah_id',
        'saq_id',
        'tanggal_visitasi',
        'jam_mulai',
        'jam_selesai',
        'status',
        'catatan_umum',
        'kesimpulan',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_visitasi' => 'date',
        ];
    }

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

    public function penilais(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'visitasi_penilais', 'visitasi_id', 'penilai_id')
                    ->withPivot('peran')
                    ->withTimestamps();
    }

    public function items(): HasMany
    {
        return $this->hasMany(VisitasiItem::class);
    }
}
