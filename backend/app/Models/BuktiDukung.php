<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BuktiDukung extends Model
{
    use HasUuids;

    protected $fillable = [
        'saq_id',
        'indikator_id',
        'saq_answer_id',
        'nama_file',
        'path',
        'tipe_file',
        'ukuran',
        'keterangan',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'ukuran' => 'integer',
        ];
    }

    public function saq(): BelongsTo
    {
        return $this->belongsTo(Saq::class);
    }

    public function indikator(): BelongsTo
    {
        return $this->belongsTo(Indikator::class);
    }

    public function saqAnswer(): BelongsTo
    {
        return $this->belongsTo(SaqAnswer::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
