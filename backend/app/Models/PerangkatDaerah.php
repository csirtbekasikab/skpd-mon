<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PerangkatDaerah extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'kode',
        'nama',
        'singkatan',
        'kategori',
        'parent_id',
        'alamat',
        'telepon',
        'email',
        'website',
        'nama_kepala',
        'nip_kepala',
        'nama_ppid',
        'nip_ppid',
        'logo',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function parent(): BelongsTo
    {
        return $this->belongsTo(PerangkatDaerah::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(PerangkatDaerah::class, 'parent_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function saqs(): HasMany
    {
        return $this->hasMany(Saq::class);
    }

    public function nilais(): HasMany
    {
        return $this->hasMany(Nilai::class);
    }

    public function visitasis(): HasMany
    {
        return $this->hasMany(Visitasi::class);
    }

    public function rencanaPerbaikans(): HasMany
    {
        return $this->hasMany(RencanaPerbaikan::class);
    }
}
