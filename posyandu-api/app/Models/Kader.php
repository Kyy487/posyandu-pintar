<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kader extends Model
{
    use HasUuids;

    protected $fillable = [
        'posyandu_id',
        'nama',
        'user_id',
        'no_hp',
    ];

    public function posyandu(): BelongsTo
    {
        return $this->belongsTo(Posyandu::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pengukuranBalitas(): HasMany
    {
        return $this->hasMany(PengukuranBalita::class);
    }

    public function pengukuranBumils(): HasMany
    {
        return $this->hasMany(PengukuranBumil::class);
    }
}
