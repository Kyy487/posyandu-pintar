<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class PengukuranBumil extends Model
{
    use HasUuids;

    protected $table = 'pengukuran_bumils';

    protected $fillable = [
        'bumil_id',
        'kader_id',
        'tanggal',
        'berat_badan',
        'lila',
        'tekanan_darah_sistolik',
        'tekanan_darah_diastolik',
        'hb',
    ];

    protected $casts = [
        'tanggal' => 'date',
        'berat_badan' => 'decimal:2',
        'lila' => 'decimal:2',
        'hb' => 'decimal:2',
    ];

    public function bumil(): BelongsTo
    {
        return $this->belongsTo(Bumil::class);
    }

    public function kader(): BelongsTo
    {
        return $this->belongsTo(Kader::class);
    }

    public function skors(): MorphMany
    {
        return $this->morphMany(SkorAi::class, 'skorable');
    }
}
