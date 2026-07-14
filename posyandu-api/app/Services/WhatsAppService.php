<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    protected string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = config('services.whatsapp.url', 'http://localhost:3001');
    }

    /**
     * Send a WhatsApp message to a specific number.
     *
     * @param string $phone
     * @param string $message
     * @return bool
     */
    public function sendMessage(string $phone, string $message): bool
    {
        if (empty($phone)) {
            Log::warning("WhatsAppService: Phone number is empty.");
            return false;
        }

        try {
            $response = Http::timeout(5)->post("{$this->baseUrl}/api/send", [
                'phone' => $phone,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info("WhatsApp message successfully sent to: {$phone}");
                return true;
            }

            Log::error("WhatsAppService failed to send message. Code: {$response->status()}, Response: {$response->body()}");
            return false;
        } catch (\Throwable $e) {
            Log::error("WhatsAppService exception: " . $e->getMessage());
            return false;
        }
    }
}
