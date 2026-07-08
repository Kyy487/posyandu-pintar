<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    /**
     * Kirim pesan WhatsApp melalui Local Node.js Gateway
     */
    public static function send(string $phone, string $message): bool
    {
        try {
            // URL mengarah ke port 3001 tempat Node.js berjalan
            $response = Http::post('http://localhost:3001/api/send', [
                'phone' => $phone,
                'message' => $message,
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Gagal menghubungi WA Gateway: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Format khusus untuk pengiriman OTP Posyandu Pintar
     */
    public static function sendOtp(string $phone, string $otpCode): bool
    {
        $message = "🔒 *POSYANDU PINTAR*\n\n";
        $message .= "Kode OTP Anda adalah: *{$otpCode}*\n\n";
        $message .= "Kode ini berlaku selama 5 menit. Jangan berikan kode ini kepada siapa pun.";

        return self::send($phone, $message);
    }
}