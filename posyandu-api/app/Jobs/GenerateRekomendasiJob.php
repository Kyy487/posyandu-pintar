<?php

namespace App\Jobs;

use App\Models\SkorAi;
use App\Services\AiRecommendationService;
use App\Services\WhatsAppService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Throwable;

class GenerateRekomendasiJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $skorId;

    /**
     * Create a new job instance.
     */
    public function __construct(string $skorId)
    {
        $this->skorId = $skorId;
    }

    /**
     * Execute the job.
     */
    public function handle(AiRecommendationService $service, ?WhatsAppService $whatsAppService = null): void
    {
        $skor = SkorAi::find($this->skorId);
        if (!$skor) {
            Log::warning("GenerateRekomendasiJob: SkorAi record not found for ID: {$this->skorId}");
            return;
        }

        try {
            $rekomendasi = $service->generate($skor);
            $skor->update([
                'rekomendasi' => $rekomendasi,
                'status_rekomendasi' => 'selesai',
            ]);
        } catch (Throwable $e) {
            Log::error("GenerateRekomendasiJob failed for SkorAi ID: {$this->skorId} with error: " . $e->getMessage());

            // Set to gagal and apply fallback recommendation directly
            $fallback = $this->getFallbackRecommendation($skor->kategori, $skor->status);
            $skor->update([
                'rekomendasi' => $fallback,
                'status_rekomendasi' => 'gagal',
            ]);
        }

        // Send WhatsApp Notification after updating recommendation
        $resolvedWhatsAppService = $whatsAppService ?? app(WhatsAppService::class);
        $this->sendWhatsAppNotification($skor, $resolvedWhatsAppService);
    }

    /**
     * In case of general job failure, handle it gracefully.
     */
    public function failed(Throwable $exception): void
    {
        Log::error("GenerateRekomendasiJob permanently failed for SkorId: {$this->skorId}. Reason: " . $exception->getMessage());
        
        $skor = SkorAi::find($this->skorId);
        if ($skor && $skor->status_rekomendasi !== 'selesai') {
            $fallback = $this->getFallbackRecommendation($skor->kategori, $skor->status);
            $skor->update([
                'rekomendasi' => $fallback,
                'status_rekomendasi' => 'gagal',
            ]);
            
            // Try to notify with fallback content
            try {
                $whatsAppService = app(WhatsAppService::class);
                $this->sendWhatsAppNotification($skor, $whatsAppService);
            } catch (\Throwable $err) {
                // Ignore errors during failure recovery notification
            }
        }
    }

    private function sendWhatsAppNotification(SkorAi $skor, WhatsAppService $whatsAppService): void
    {
        try {
            $measurement = $skor->skorable;
            if (!$measurement) {
                return;
            }

            if ($skor->skorable_type === \App\Models\PengukuranBalita::class) {
                $balita = $measurement->balita;
                if (!$balita) return;
                $parent = $balita->orangTua;
                if (!$parent || empty($parent->no_hp)) return;

                $tanggal = $measurement->tanggal instanceof \Carbon\Carbon 
                    ? $measurement->tanggal->format('d-m-Y') 
                    : \Carbon\Carbon::parse($measurement->tanggal)->format('d-m-Y');

                $msg = "Halo Ibu/Bapak *" . $parent->nama . "*,\n\n"
                    . "Hasil pemeriksaan tumbuh kembang anak Anda *" . $balita->nama . "* pada tanggal *" . $tanggal . "* telah dihitung:\n"
                    . "- Berat Badan: *" . $measurement->berat_badan . " kg*\n"
                    . "- Tinggi Badan: *" . $measurement->tinggi_badan . " cm*\n"
                    . "- Status " . $skor->kategori . ": *" . $skor->status . "* (Z-Score: " . $skor->z_score . ")\n\n"
                    . "*Rekomendasi Gizi Pintar (AI):*\n" . $skor->rekomendasi . "\n\n"
                    . "Terima kasih, tetap pantau tumbuh kembang si kecil di Posyandu Digital.";

                $whatsAppService->sendMessage($parent->no_hp, $msg);
            } elseif ($skor->skorable_type === \App\Models\PengukuranBumil::class) {
                $bumil = $measurement->bumil;
                if (!$bumil) return;
                $parent = $bumil->orangTua;
                if (!$parent || empty($parent->no_hp)) return;

                $tanggal = $measurement->tanggal instanceof \Carbon\Carbon 
                    ? $measurement->tanggal->format('d-m-Y') 
                    : \Carbon\Carbon::parse($measurement->tanggal)->format('d-m-Y');

                $hbInfo = $measurement->hb ? "- Kadar Hb: *" . $measurement->hb . " g/dL*\n" : "";

                $msg = "Halo Ibu *" . $bumil->nama . "*,\n\n"
                    . "Hasil pemeriksaan kehamilan Anda pada tanggal *" . $tanggal . "* telah dihitung:\n"
                    . "- Berat Badan: *" . $measurement->berat_badan . " kg*\n"
                    . "- Lingkar Lengan Atas (LILA): *" . $measurement->lila . " cm*\n"
                    . "- Status LILA: *" . $skor->status . "*\n"
                    . $hbInfo . "\n"
                    . "*Rekomendasi Kehamilan (AI):*\n" . $skor->rekomendasi . "\n\n"
                    . "Terima kasih, semoga kehamilan Anda selalu sehat. Pantau terus kesehatan Anda di Posyandu Digital.";

                $whatsAppService->sendMessage($parent->no_hp, $msg);
            }
        } catch (\Throwable $e) {
            Log::error("Failed to send WhatsApp notification in job: " . $e->getMessage());
        }
    }

    private function getFallbackRecommendation(string $kategori, string $status): string
    {
        if ($kategori === 'BB/U') {
            if ($status === 'Normal') {
                return 'Berat badan anak Anda normal dan sehat. Lanjutkan pemberian ASI/MPASI dengan gizi seimbang, pastikan jadwal makan teratur, serta pantau terus perkembangannya di Posyandu setiap bulan.';
            }
            return 'Berat badan anak Anda di bawah rentang normal. Disarankan untuk berkonsultasi dengan Bidan atau petugas Puskesmas, memberikan MPASI padat gizi kaya protein hewani, serta memantau asupan ASI/susu formula anak secara berkala.';
        }
        if ($kategori === 'TB/U') {
            if ($status === 'Normal') {
                return 'Tinggi badan anak Anda berkembang dengan baik dan sesuai usianya. Tetap berikan makanan bergizi yang mendukung kesehatan tulang seperti kalsium dan vitamin D, serta jaga waktu tidur yang cukup bagi si kecil.';
            }
            return 'Tinggi badan anak Anda tergolong pendek untuk usianya (risiko stunting). Sangat penting untuk berkonsultasi dengan dokter anak atau petugas Puskesmas, meningkatkan asupan protein hewani (telur, ikan, daging), dan menjaga kebersihan lingkungan.';
        }
        if ($kategori === 'LILA') {
            if ($status === 'Risiko KEK') {
                return 'Ukuran lingkar lengan atas Anda kurang dari 23.5 cm, menandakan risiko Kurang Energi Kronis (KEK). Mohon segera periksakan kehamilan Anda ke Bidan atau Puskesmas, konsumsi PMT (Pemberian Makanan Tambahan) Ibu Hamil, dan penuhi istirahat cukup.';
            }
            return 'Lingkar lengan atas Anda normal. Lanjutkan konsumsi makanan kaya nutrisi seimbang untuk mendukung perkembangan janin dan jaga kesehatan fisik Anda.';
        }
        return 'Hasil pemeriksaan telah tercatat. Tetap jaga pola makan sehat bergizi seimbang dan lakukan pemeriksaan rutin di Posyandu terdekat.';
    }
}
