<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VisitasiItem extends Model
{
    use HasUuids;

    protected $fillable = [
        'visitasi_id',
        'indikator_id',
        'tersedia',
        'kondisi',
        'catatan',
        'foto',
    ];

    protected function casts(): array
    {
        return [
            'tersedia' => 'boolean',
        ];
    }

    public function visitasi(): BelongsTo
    {
        return $this->belongsTo(Visitasi::class);
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(Indikator::class);
    }
}
