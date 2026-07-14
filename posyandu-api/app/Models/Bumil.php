<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Bumil extends Model
{
    use HasUuids;

    protected $fillable = [
        'orang_tua_id',
        'posyandu_id',
        'nama',
        'hpht',
        'usia_kandungan_awal',
    ];

    protected $casts = [
        'hpht' => 'date',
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
        return $this->hasMany(PengukuranBumil::class, 'bumil_id');
    }

    /**
     * Get current gestational age in weeks.
     */
    public function getUsiaKandunganMingguAttribute(): int
    {
        if (!$this->hpht) {
            return $this->usia_kandungan_awal;
        }
        $weeksDiff = (int) Carbon::parse($this->hpht)->diffInWeeks(Carbon::now());
        return $this->usia_kandungan_awal + $weeksDiff;
    }

    /**
     * Get gestational age in weeks at a specific date.
     */
    public function getUsiaKandunganMingguPada(string $tanggal): int
    {
        if (!$this->hpht) {
            return $this->usia_kandungan_awal;
        }
        $weeksDiff = (int) Carbon::parse($this->hpht)->diffInWeeks(Carbon::parse($tanggal));
        return $this->usia_kandungan_awal + $weeksDiff;
    }
}
