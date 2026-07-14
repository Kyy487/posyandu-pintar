<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BalitaController;
use App\Http\Controllers\BumilController;
use App\Http\Controllers\PengukuranController;
use App\Http\Controllers\PosyanduController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Auth Public
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Auth Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth profile
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Super Admin Only: Posyandu & Kader Management
    Route::middleware('role:super_admin')->group(function () {
        Route::get('/posyandus', [PosyanduController::class, 'index']);
        Route::post('/posyandus', [PosyanduController::class, 'store']);
        Route::get('/posyandus/{id}/kaders', [PosyanduController::class, 'listKaders']);
        Route::post('/kaders', [PosyanduController::class, 'storeKader']);
    });

    // Shared list of parents (Kader/Super Admin only)
    Route::get('/parents', [PosyanduController::class, 'listParents'])->middleware('role:kader|super_admin');

    // Balitas (All roles can list/show/store, but controllers enforce strict content scoping)
    Route::get('/balitas', [BalitaController::class, 'index']);
    Route::post('/balitas', [BalitaController::class, 'store']);
    Route::get('/balitas/{id}', [BalitaController::class, 'show']);
    Route::put('/balitas/{id}', [BalitaController::class, 'update']);

    // Bumils
    Route::get('/bumils', [BumilController::class, 'index']);
    Route::post('/bumils', [BumilController::class, 'store']);
    Route::get('/bumils/{id}', [BumilController::class, 'show']);

    // Pengukuran (Measurements)
    // Insertion is restricted to Kader or Super Admin
    Route::post('/balitas/{id}/pengukuran', [PengukuranController::class, 'storeBalita'])->middleware('role:kader|super_admin');
    Route::post('/bumils/{id}/pengukuran', [PengukuranController::class, 'storeBumil'])->middleware('role:kader|super_admin');
    
    // History reading (scoped by controller to Kader or Owner Parent)
    Route::get('/balitas/{id}/pengukuran', [PengukuranController::class, 'getBalitaHistory']);
    Route::get('/bumils/{id}/pengukuran', [PengukuranController::class, 'getBumilHistory']);

    // Skors & Rekomendasi
    Route::get('/pengukuran-balita/{id}/skor', [PengukuranController::class, 'getBalitaSkor']);
    Route::get('/pengukuran-bumil/{id}/skor', [PengukuranController::class, 'getBumilSkor']);
    Route::get('/balitas/{id}/skor-terbaru', [PengukuranController::class, 'getBalitaSkorTerbaru']);
});
