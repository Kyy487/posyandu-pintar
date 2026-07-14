<?php

namespace App\Services;

use App\Models\SkorAi;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

class AiRecommendationService
{
    /**
     * Generate recommendation for a specific SkorAi.
     */
    public function generate(SkorAi $skor): string
    {
        $kategori = $skor->kategori;
        $status = $skor->status;
        $measurement = $skor->skorable;

        if (!$measurement) {
            return $this->getFallbackRecommendation($kategori, $status);
        }

        $usiaBulan = 0;
        $jenisKelamin = 'N/A';
        $history = [];

        if ($skor->skorable_type === 'App\Models\PengukuranBalita') {
            $balita = $measurement->balita;
            if ($balita) {
                $usiaBulan = $balita->getUsiaBulanPada($measurement->tanggal->format('Y-m-d'));
                $jenisKelamin = $balita->jenis_kelamin;
                
                $history = $balita->pengukuran()
                    ->where('tanggal', '<=', $measurement->tanggal)
                    ->orderBy('tanggal', 'desc')
                    ->limit(6)
                    ->get()
                    ->map(function ($p) use ($balita) {
                        return [
                            'tanggal' => $p->tanggal->format('Y-m-d'),
                            'berat_badan' => (float)$p->berat_badan,
                            'tinggi_badan' => (float)$p->tinggi_badan,
                            'usia_bulan' => $balita->getUsiaBulanPada($p->tanggal->format('Y-m-d')),
                        ];
                    })
                    ->reverse()
                    ->values()
                    ->toArray();
            }
        } elseif ($skor->skorable_type === 'App\Models\PengukuranBumil') {
            $bumil = $measurement->bumil;
            if ($bumil) {
                $usiaBulan = $bumil->getUsiaKandunganMingguPada($measurement->tanggal->format('Y-m-d'));
                $jenisKelamin = 'N/A';
                
                $history = $bumil->pengukuran()
                    ->where('tanggal', '<=', $measurement->tanggal)
                    ->orderBy('tanggal', 'desc')
                    ->limit(6)
                    ->get()
                    ->map(function ($p) use ($bumil) {
                        return [
                            'tanggal' => $p->tanggal->format('Y-m-d'),
                            'berat_badan' => (float)$p->berat_badan,
                            'lila' => (float)$p->lila,
                            'hb' => $p->hb ? (float)$p->hb : null,
                            'usia_kandungan_minggu' => $bumil->getUsiaKandunganMingguPada($p->tanggal->format('Y-m-d')),
                        ];
                    })
                    ->reverse()
                    ->values()
                    ->toArray();
            }
        }

        $pythonAiUrl = env('PYTHON_AI_URL', 'http://localhost:5005');

        try {
            $response = Http::timeout(5)->post("{$pythonAiUrl}/api/recommend", [
                'kategori' => $kategori,
                'jenis_kelamin' => $jenisKelamin,
                'usia_bulan' => $usiaBulan,
                'status' => $status,
                'z_score' => $skor->z_score !== null ? (float)$skor->z_score : null,
                'history' => $history,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $recommendation = $data['recommendation'] ?? '';
                if (!empty($recommendation)) {
                    return $recommendation;
                }
            }

            throw new \Exception("Python AI Service failed with status: " . $response->status());
        } catch (\Throwable $e) {
            Log::error("Python AI Service call failed: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Get static fallback recommendation based on status and category.
     */
    private function getFallbackRecommendation(string $kategori, string $status): string
    {
        if ($kategori === 'BB/U') {
            if ($status === 'Normal') {
                return 'Berat badan anak Anda normal dan sehat. Lanjutkan pemberian ASI/MPASI dengan gizi seimbang, pastikan jadwal makan teratur, serta pantau terus perkembangannya di Posyandu setiap bulan.';
            }
            if (in_array($status, ['Kurang', 'Sangat Kurang'])) {
                return 'Berat badan anak Anda di bawah rentang normal. Disarankan untuk berkonsultasi dengan Bidan atau petugas Puskesmas, memberikan MPASI padat gizi kaya protein hewani, serta memantau asupan ASI/susu formula anak secara berkala.';
            }
            if ($status === 'Risiko Lebih') {
                return 'Berat badan anak Anda berada di atas rentang rata-rata. Cobalah kurangi asupan makanan manis atau berkadar gula tinggi, pastikan aktivitas fisik anak aktif, dan konsultasikan dengan tenaga kesehatan di Puskesmas untuk evaluasi pola makannya.';
            }
        }

        if ($kategori === 'TB/U') {
            if ($status === 'Normal') {
                return 'Tinggi badan anak Anda berkembang dengan baik dan sesuai usianya. Tetap berikan makanan bergizi yang mendukung kesehatan tulang seperti kalsium dan vitamin D, serta jaga waktu tidur yang cukup bagi si kecil.';
            }
            if (in_array($status, ['Pendek', 'Sangat Pendek'])) {
                return 'Tinggi badan anak Anda tergolong pendek untuk usianya (risiko stunting). Sangat penting untuk berkonsultasi dengan dokter anak atau petugas Puskesmas, meningkatkan asupan protein hewani (telur, ikan, daging), dan menjaga kebersihan lingkungan.';
            }
            if ($status === 'Tinggi') {
                return 'Tinggi badan anak Anda berada di atas rata-rata usianya. Kondisi ini umumnya baik dan dipengaruhi faktor keturunan. Lanjutkan pola makan bernutrisi seimbang dan dukung aktivitas fisik yang aktif untuk pertumbuhan optimal.';
            }
        }

        if ($kategori === 'LILA') {
            if ($status === 'Risiko KEK') {
                return 'Ukuran lingkar lengan atas Anda kurang dari 23.5 cm, menandakan risiko Kurang Energi Kronis (KEK). Mohon segera periksakan kehamilan Anda ke Bidan atau Puskesmas, konsumsi PMT (Pemberian Makanan Tambahan) Ibu Hamil, dan penuhi istirahat cukup.';
            }
            return 'Lingkar lengan atas Anda normal. Lanjutkan konsumsi makanan kaya nutrisi seimbang untuk mendukung perkembangan janin dan jaga kesehatan fisik Anda.';
        }

        if ($kategori === 'Hb') {
            if ($status === 'Anemia') {
                return 'Kadar hemoglobin Anda di bawah normal (anemia). Disarankan untuk segera berkonsultasi ke Bidan/Puskesmas, rutin meminum Tablet Tambah Darah (TTD) sesuai anjuran, serta konsumsi makanan kaya zat besi seperti hati ayam, bayam, dan daging merah.';
            }
            return 'Kadar hemoglobin Anda normal. Tetap konsumsi makanan bergizi seimbang, terutama zat besi, dan lanjutkan meminum Tablet Tambah Darah (TTD) secara rutin untuk mencegah anemia.';
        }

        return 'Hasil pemeriksaan telah tercatat. Tetap jaga pola makan sehat bergizi seimbang dan lakukan pemeriksaan rutin di Posyandu terdekat.';
    }
}
