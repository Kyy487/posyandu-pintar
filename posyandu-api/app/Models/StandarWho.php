<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class StandarWho extends Model
{
    use HasUuids;

    protected $table = 'standar_who';

    protected $fillable = [
        'indikator',
        'jenis_kelamin',
        'usia_bulan',
        'median',
        'sd',
    ];

    protected $casts = [
        'median' => 'decimal:3',
        'sd' => 'decimal:3',
        'usia_bulan' => 'integer',
    ];
}
