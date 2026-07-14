<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Posyandu extends Model
{
    use HasUuids;

    protected $fillable = [
        'nama',
        'wilayah',
        'alamat',
    ];

    public function kaders(): HasMany
    {
        return $this->hasMany(Kader::class);
    }

    public function balitas(): HasMany
    {
        return $this->hasMany(Balita::class);
    }

    public function bumils(): HasMany
    {
        return $this->hasMany(Bumil::class);
    }
}
