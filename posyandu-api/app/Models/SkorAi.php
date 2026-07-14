<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class SkorAi extends Model
{
    use HasUuids;

    protected $table = 'skor_ais';

    protected $fillable = [
        'skorable_id',
        'skorable_type',
        'kategori',
        'status',
        'z_score',
        'rekomendasi',
        'status_rekomendasi',
    ];

    protected $casts = [
        'z_score' => 'decimal:2',
    ];

    public function skorable(): MorphTo
    {
        return $this->morphTo();
    }
}
