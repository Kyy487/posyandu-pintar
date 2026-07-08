<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\WhatsAppService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * 1. LOGIN UTAMA (Menggunakan Nomor HP & Password/PIN)
     * Digunakan untuk masuk sehari-hari agar cepat dan tidak menguras kuota API WhatsApp.
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => 'required|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'meta' => ['code' => 422, 'status' => 'error', 'message' => 'Format data tidak valid.'],
                'data' => $validator->errors()
            ], 422);
        }

        $user = User::where('phone_number', $request->phone_number)->first();

        // Cek apakah user ada dan password/PIN cocok menggunakan Hash
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'meta' => ['code' => 401, 'status' => 'error', 'message' => 'Nomor WhatsApp atau Password salah.'],
                'data' => null
            ], 401);
        }

        // Terbitkan Token Sanctum
        $token = $user->createToken('posyandu-auth-token')->plainTextToken;

        return response()->json([
            'meta' => ['code' => 200, 'status' => 'success', 'message' => 'Login berhasil.'],
            'data' => [
                'access_token' => $token,
                'token_type' => 'Bearer',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'phone_number' => $user->phone_number,
                    'roles' => $user->getRoleNames(),
                ]
            ]
        ]);
    }

    /**
     * 2. REQUEST OTP
     * Digunakan khusus saat alur Pendaftaran Akun Baru atau Lupa Password.
     */
    public function requestOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => 'required|string|min:9|max:15',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'meta' => ['code' => 422, 'status' => 'error', 'message' => 'Validasi gagal.'],
                'data' => $validator->errors()
            ], 422);
        }

        $user = User::where('phone_number', $request->phone_number)->first();

        if (!$user) {
            return response()->json([
                'meta' => ['code' => 404, 'status' => 'error', 'message' => 'Nomor HP tidak terdaftar.'],
                'data' => null
            ], 404);
        }

        $otpCode = (string) random_int(100000, 999999);

        $user->update([
            'otp_code' => $otpCode,
            'otp_expires_at' => now()->addMinutes(5),
        ]);

        $isSent = WhatsAppService::sendOtp($user->phone_number, $otpCode);

        if (!$isSent) {
            return response()->json([
                'meta' => ['code' => 500, 'status' => 'error', 'message' => 'Gagal mengirim pesan WhatsApp. Pastikan Gateway aktif.'],
                'data' => null
            ], 500);
        }

        return response()->json([
            'meta' => ['code' => 200, 'status' => 'success', 'message' => 'Kode OTP telah dikirim ke WhatsApp Anda.'],
            'data' => null
        ]);
    }

    /**
     * 3. VERIFIKASI OTP
     * Digunakan untuk memvalidasi OTP saat pendaftaran/verifikasi akun.
     */
    public function verifyOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => 'required|string',
            'otp_code' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'meta' => ['code' => 422, 'status' => 'error', 'message' => 'Format data tidak valid.'],
                'data' => $validator->errors()
            ], 422);
        }

        $user = User::where('phone_number', $request->phone_number)->first();

        if (!$user) {
            return response()->json([
                'meta' => ['code' => 404, 'status' => 'error', 'message' => 'Nomor HP tidak ditemukan.'],
                'data' => null
            ], 404);
        }

        if (empty($user->otp_code) || (string)$user->otp_code !== (string)$request->otp_code) {
            return response()->json([
                'meta' => ['code' => 401, 'status' => 'error', 'message' => 'Kode OTP salah.'],
                'data' => null
            ], 401);
        }

        if (now()->greaterThan($user->otp_expires_at)) {
            return response()->json([
                'meta' => ['code' => 401, 'status' => 'error', 'message' => 'Kode OTP sudah kedaluwarsa.'],
                'data' => null
            ], 401);
        }

        // OTP Valid! Hapus OTP dari database agar tidak bisa dipakai ulang
        $user->update([
            'otp_code' => null,
            'otp_expires_at' => null,
            // Jika Anda punya kolom is_verified, bisa diaktifkan di sini:
            // 'is_verified' => true, 
        ]);

        return response()->json([
            'meta' => ['code' => 200, 'status' => 'success', 'message' => 'Verifikasi berhasil dilakukan.'],
            'data' => null
        ]);
    }

    /**
     * 4. LOGOUT
     * Menghapus token dari database saat user keluar.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'meta' => ['code' => 200, 'status' => 'success', 'message' => 'Logout berhasil.'],
            'data' => null
        ]);
    }
}