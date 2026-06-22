<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RencanaPerbaikan extends Model
{
    use HasUuids;

    protected $fillable = [
        'nilai_id',
        'perangkat_daerah_id',
        'indikator_id',
        'rencana_aksi',
        'target',
        'deadline',
        'status',
        'progress',
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'date',
        ];
    }

    public function nilai(): BelongsTo
    {
        return $this->belongsTo(Nilai::class);
    }

    public function perangkatDaerah(): BelongsTo
    {
        return $this->belongsTo(PerangkatDaerah::class);
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(Indikator::class);
    }
}
