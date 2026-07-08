<?php

use App\Http\Controllers\API\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (Tidak perlu token)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/request-otp', [AuthController::class, 'requestOtp']);
    Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
});

/*
|--------------------------------------------------------------------------
| Protected Routes (Wajib membawa Token Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    
    // Endpoint untuk mendapatkan data user yang sedang login
    Route::get('/user', function (Request $request) {
        $user = $request->user();
        $user->roles = $user->getRoleNames(); // Sisipkan array role
        return response()->json(['data' => $user]);
    });

    // Endpoint Logout
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    
});