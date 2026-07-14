<?php

namespace App\Services;

use App\Models\StandarWho;

class ZScoreCalculator
{
    /**
     * Calculate Z-score and return status.
     *
     * @param float $nilaiUkur The measured value (weight in kg, height in cm)
     * @param int $usiaBulan Age in months
     * @param string $jenisKelamin Gender ('L' or 'P')
     * @param string $indikator Indicator ('BB/U' or 'TB/U')
     * @return array [z_score, status, kategori]
     */
    public function calculate(float $nilaiUkur, int $usiaBulan, string $jenisKelamin, string $indikator): array
    {
        // Clamp age between 0 and 60 months
        $usiaBulanClamped = max(0, min(60, $usiaBulan));

        $standard = StandarWho::where([
            'indikator' => $indikator,
            'jenis_kelamin' => $jenisKelamin,
            'usia_bulan' => $usiaBulanClamped
        ])->first();

        if (!$standard) {
            // Fallback default values in case of any database missing data
            $median = 10.0;
            $sd = 1.0;
        } else {
            $median = (float) $standard->median;
            $sd = (float) $standard->sd;
        }

        // Calculate Z-Score
        if ($sd == 0) {
            $zScore = 0.0;
        } else {
            $zScore = ($nilaiUkur - $median) / $sd;
        }

        // Determine Status based on WHO categories
        $status = 'Normal';
        if ($indikator === 'BB/U') {
            if ($zScore < -3) {
                $status = 'Sangat Kurang';
            } elseif ($zScore < -2) {
                $status = 'Kurang';
            } elseif ($zScore <= 2) {
                $status = 'Normal';
            } else {
                $status = 'Risiko Lebih';
            }
        } elseif ($indikator === 'TB/U') {
            if ($zScore < -3) {
                $status = 'Sangat Pendek';
            } elseif ($zScore < -2) {
                $status = 'Pendek';
            } elseif ($zScore <= 2) {
                $status = 'Normal';
            } else {
                $status = 'Tinggi';
            }
        }

        return [
            'z_score' => round($zScore, 2),
            'status' => $status,
            'kategori' => $indikator,
        ];
    }
}
