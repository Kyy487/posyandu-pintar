<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Balita extends Model
{
    use HasUuids;

    protected $fillable = [
        'orang_tua_id',
        'posyandu_id',
        'nama',
        'tanggal_lahir',
        'jenis_kelamin',
    ];

    protected $casts = [
        'tanggal_lahir' => 'date',
    ];

    public function orangTua(): BelongsTo
    {
        return $this->belongsTo(OrangTua::class, 'orang_tua_id');
    }

    public function posyandu(): BelongsTo
    {
        return $this->belongsTo(Posyandu::class);
    }

    public function pengukurans(): HasMany
    {
        return $this->hasMany(PengukuranBalita::class, 'balita_id');
    }

    /**
     * Get age in months.
     */
    public function getUsiaBulanAttribute(): int
    {
        if (!$this->tanggal_lahir) {
            return 0;
        }
        return (int) Carbon::parse($this->tanggal_lahir)->diffInMonths(Carbon::now());
    }

    /**
     * Get age in months at a specific date.
     */
    public function getUsiaBulanPada(string $tanggal): int
    {
        if (!$this->tanggal_lahir) {
            return 0;
        }
        return (int) Carbon::parse($this->tanggal_lahir)->diffInMonths(Carbon::parse($tanggal));
    }
}
