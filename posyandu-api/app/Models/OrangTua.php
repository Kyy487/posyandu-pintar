<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrangTua extends Model
{
    use HasUuids;

    protected $table = 'orang_tuas';

    protected $fillable = [
        'nama',
        'user_id',
        'no_hp',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function balitas(): HasMany
    {
        return $this->hasMany(Balita::class, 'orang_tua_id');
    }

    public function bumils(): HasMany
    {
        return $this->hasMany(Bumil::class, 'orang_tua_id');
    }
}
