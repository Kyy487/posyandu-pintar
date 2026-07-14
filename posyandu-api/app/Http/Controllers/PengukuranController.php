<?php

namespace App\Http\Controllers;

use App\Models\Balita;
use App\Models\Bumil;
use App\Models\Kader;
use App\Models\OrangTua;
use App\Models\PengukuranBalita;
use App\Models\PengukuranBumil;
use App\Models\SkorAi;
use App\Services\ZScoreCalculator;
use App\Jobs\GenerateRekomendasiJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class PengukuranController extends Controller
{
    private ZScoreCalculator $zScoreCalculator;

    public function __construct(ZScoreCalculator $zScoreCalculator)
    {
        $this->zScoreCalculator = $zScoreCalculator;
    }

    private function getProfile()
    {
        $user = Auth::user();
        if ($user->hasRole('kader')) {
            return Kader::where('user_id', $user->id)->first();
        }
        if ($user->hasRole('orang_tua')) {
            return OrangTua::where('user_id', $user->id)->first();
        }
        return null;
    }

    /**
     * POST /balitas/{id}/pengukuran
     */
    public function storeBalita(Request $request, $id)
    {
        $user = Auth::user();
        $balita = Balita::findOrFail($id);

        // Authorization check: Kader only, and must belong to the child's posyandu
        if (!$user->hasRole('kader') && !$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak. Hanya kader yang dapat memasukkan data pengukuran.'], 403);
        }

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $balita->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak. Balita berada di luar wilayah posyandu Anda.'], 403);
            }
        }

        $data = $request->validate([
            'tanggal' => 'required|date',
            'berat_badan' => 'required|numeric|min:0.5|max:100.0',
            'tinggi_badan' => 'required|numeric|min:20.0|max:200.0',
            'lingkar_kepala' => 'nullable|numeric|min:10.0|max:80.0',
            'lila' => 'nullable|numeric|min:5.0|max:50.0',
        ]);

        $kaderProfile = $this->getProfile();
        $kaderId = $kaderProfile ? $kaderProfile->id : null;

        // Fallback for super_admin who might not have a kader ID
        if (!$kaderId && $user->hasRole('super_admin')) {
            // Find any kader in that posyandu or create a dummy/use system
            $firstKader = Kader::where('posyandu_id', $balita->posyandu_id)->first();
            $kaderId = $firstKader ? $firstKader->id : null;
            if (!$kaderId) {
                return response()->json(['message' => 'Tidak dapat melakukan pengukuran karena posyandu ini belum memiliki kader.'], 400);
            }
        }

        $pengukuran = PengukuranBalita::create([
            'balita_id' => $balita->id,
            'kader_id' => $kaderId,
            'tanggal' => $data['tanggal'],
            'berat_badan' => $data['berat_badan'],
            'tinggi_badan' => $data['tinggi_badan'],
            'lingkar_kepala' => $data['lingkar_kepala'] ?? null,
            'lila' => $data['lila'] ?? null,
        ]);

        // Calculate age in months at measurement date
        $usiaBulan = $balita->getUsiaBulanPada($data['tanggal']);

        // Calculate BB/U
        $bbuResult = $this->zScoreCalculator->calculate($data['berat_badan'], $usiaBulan, $balita->jenis_kelamin, 'BB/U');
        $bbuSkor = SkorAi::create([
            'skorable_id' => $pengukuran->id,
            'skorable_type' => PengukuranBalita::class,
            'kategori' => 'BB/U',
            'status' => $bbuResult['status'],
            'z_score' => $bbuResult['z_score'],
            'status_rekomendasi' => 'pending',
        ]);
        GenerateRekomendasiJob::dispatch($bbuSkor->id);

        // Calculate TB/U
        $tbuResult = $this->zScoreCalculator->calculate($data['tinggi_badan'], $usiaBulan, $balita->jenis_kelamin, 'TB/U');
        $tbuSkor = SkorAi::create([
            'skorable_id' => $pengukuran->id,
            'skorable_type' => PengukuranBalita::class,
            'kategori' => 'TB/U',
            'status' => $tbuResult['status'],
            'z_score' => $tbuResult['z_score'],
            'status_rekomendasi' => 'pending',
        ]);
        GenerateRekomendasiJob::dispatch($tbuSkor->id);

        // Format return to match contract example
        return response()->json([
            'data' => [
                'id' => $pengukuran->id,
                'tanggal' => $pengukuran->tanggal->format('Y-m-d'),
                'berat_badan' => (float)$pengukuran->berat_badan,
                'tinggi_badan' => (float)$pengukuran->tinggi_badan,
                'skor' => [
                    'status' => $bbuSkor->status,
                    'z_score' => (float)$bbuSkor->z_score,
                    'kategori' => $bbuSkor->kategori,
                    'status_rekomendasi' => $bbuSkor->status_rekomendasi
                ]
            ],
            'message' => 'Pengukuran tersimpan, rekomendasi AI sedang diproses.'
        ], 201);
    }

    /**
     * GET /balitas/{id}/pengukuran
     */
    public function getBalitaHistory($id)
    {
        $user = Auth::user();
        $balita = Balita::findOrFail($id);

        // Scoping / Authorization
        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $balita->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent || $balita->orang_tua_id !== $parent->id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        } elseif (!$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $history = PengukuranBalita::with(['skors', 'kader'])
            ->where('balita_id', $balita->id)
            ->orderBy('tanggal', 'desc')
            ->get();

        return response()->json([
            'data' => $history
        ]);
    }

    /**
     * POST /bumils/{id}/pengukuran
     */
    public function storeBumil(Request $request, $id)
    {
        $user = Auth::user();
        $bumil = Bumil::findOrFail($id);

        if (!$user->hasRole('kader') && !$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $bumil->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        }

        $data = $request->validate([
            'tanggal' => 'required|date',
            'berat_badan' => 'required|numeric|min:30.0|max:200.0',
            'lila' => 'required|numeric|min:10.0|max:60.0',
            'tekanan_darah_sistolik' => 'nullable|integer|min:40|max:250',
            'tekanan_darah_diastolik' => 'nullable|integer|min:30|max:180',
            'hb' => 'nullable|numeric|min:3.0|max:25.0',
        ]);

        $kaderProfile = $this->getProfile();
        $kaderId = $kaderProfile ? $kaderProfile->id : null;

        if (!$kaderId && $user->hasRole('super_admin')) {
            $firstKader = Kader::where('posyandu_id', $bumil->posyandu_id)->first();
            $kaderId = $firstKader ? $firstKader->id : null;
            if (!$kaderId) {
                return response()->json(['message' => 'Tidak dapat melakukan pengukuran karena posyandu ini belum memiliki kader.'], 400);
            }
        }

        $pengukuran = PengukuranBumil::create([
            'bumil_id' => $bumil->id,
            'kader_id' => $kaderId,
            'tanggal' => $data['tanggal'],
            'berat_badan' => $data['berat_badan'],
            'lila' => $data['lila'],
            'tekanan_darah_sistolik' => $data['tekanan_darah_sistolik'] ?? null,
            'tekanan_darah_diastolik' => $data['tekanan_darah_diastolik'] ?? null,
            'hb' => $data['hb'] ?? null,
        ]);

        // Evaluate LILA
        $lilaStatus = $data['lila'] < 23.5 ? 'Risiko KEK' : 'Normal';
        $lilaSkor = SkorAi::create([
            'skorable_id' => $pengukuran->id,
            'skorable_type' => PengukuranBumil::class,
            'kategori' => 'LILA',
            'status' => $lilaStatus,
            'z_score' => null,
            'status_rekomendasi' => 'pending',
        ]);
        GenerateRekomendasiJob::dispatch($lilaSkor->id);

        // Evaluate Hb if provided
        $hbSkor = null;
        if (!empty($data['hb'])) {
            $hbStatus = $data['hb'] < 11.0 ? 'Anemia' : 'Normal';
            $hbSkor = SkorAi::create([
                'skorable_id' => $pengukuran->id,
                'skorable_type' => PengukuranBumil::class,
                'kategori' => 'Hb',
                'status' => $hbStatus,
                'z_score' => null,
                'status_rekomendasi' => 'pending',
            ]);
            GenerateRekomendasiJob::dispatch($hbSkor->id);
        }

        return response()->json([
            'data' => [
                'id' => $pengukuran->id,
                'tanggal' => $pengukuran->tanggal->format('Y-m-d'),
                'berat_badan' => (float)$pengukuran->berat_badan,
                'lila' => (float)$pengukuran->lila,
                'skor' => [
                    'status' => $lilaSkor->status,
                    'kategori' => $lilaSkor->kategori,
                    'status_rekomendasi' => $lilaSkor->status_rekomendasi
                ]
            ],
            'message' => 'Pengukuran tersimpan, rekomendasi AI sedang diproses.'
        ], 201);
    }

    /**
     * GET /bumils/{id}/pengukuran
     */
    public function getBumilHistory($id)
    {
        $user = Auth::user();
        $bumil = Bumil::findOrFail($id);

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $bumil->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent || $bumil->orang_tua_id !== $parent->id) {
                return response()->json(['message' => 'Akses ditolak.'], 403);
            }
        } elseif (!$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $history = PengukuranBumil::with(['skors', 'kader'])
            ->where('bumil_id', $bumil->id)
            ->orderBy('tanggal', 'desc')
            ->get();

        return response()->json([
            'data' => $history
        ]);
    }

    /**
     * GET /pengukuran-balita/{id}/skor
     */
    public function getBalitaSkor($id)
    {
        $measurement = PengukuranBalita::findOrFail($id);
        $this->authorizeAccessToBalita($measurement->balita);

        $skors = SkorAi::where('skorable_id', $id)
            ->where('skorable_type', PengukuranBalita::class)
            ->get();

        return response()->json([
            'data' => $skors
        ]);
    }

    /**
     * GET /pengukuran-bumil/{id}/skor
     */
    public function getBumilSkor($id)
    {
        $measurement = PengukuranBumil::findOrFail($id);
        $this->authorizeAccessToBumil($measurement->bumil);

        $skors = SkorAi::where('skorable_id', $id)
            ->where('skorable_type', PengukuranBumil::class)
            ->get();

        return response()->json([
            'data' => $skors
        ]);
    }

    /**
     * GET /balitas/{id}/skor-terbaru
     */
    public function getBalitaSkorTerbaru($id)
    {
        $balita = Balita::findOrFail($id);
        $this->authorizeAccessToBalita($balita);

        // Find the latest measurement
        $latestMeasurement = PengukuranBalita::where('balita_id', $id)
            ->orderBy('tanggal', 'desc')
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$latestMeasurement) {
            return response()->json([
                'data' => null,
                'message' => 'Belum ada data pengukuran untuk balita ini.'
            ]);
        }

        // Get the BB/U score (primary nutrition indicator)
        $skor = SkorAi::where('skorable_id', $latestMeasurement->id)
            ->where('skorable_type', PengukuranBalita::class)
            ->where('kategori', 'BB/U')
            ->first();

        if (!$skor) {
            return response()->json([
                'data' => null
            ]);
        }

        return response()->json([
            'data' => [
                'status' => $skor->status,
                'z_score' => (float)$skor->z_score,
                'kategori' => $skor->kategori,
                'rekomendasi' => $skor->rekomendasi,
                'status_rekomendasi' => $skor->status_rekomendasi
            ]
        ]);
    }

    private function authorizeAccessToBalita(Balita $balita)
    {
        $user = Auth::user();
        if ($user->hasRole('super_admin')) {
            return;
        }

        $profile = $this->getProfile();
        if (!$profile) {
            abort(403, 'Profil tidak ditemukan.');
        }

        if ($user->hasRole('kader')) {
            if ($balita->posyandu_id !== $profile->posyandu_id) {
                abort(403, 'Akses ditolak. Balita di luar posyandu Anda.');
            }
        } elseif ($user->hasRole('orang_tua')) {
            if ($balita->orang_tua_id !== $profile->id) {
                abort(403, 'Akses ditolak. Hanya pemilik data anak yang diizinkan.');
            }
        }
    }

    private function authorizeAccessToBumil(Bumil $bumil)
    {
        $user = Auth::user();
        if ($user->hasRole('super_admin')) {
            return;
        }

        $profile = $this->getProfile();
        if (!$profile) {
            abort(403, 'Profil tidak ditemukan.');
        }

        if ($user->hasRole('kader')) {
            if ($bumil->posyandu_id !== $profile->posyandu_id) {
                abort(403, 'Akses ditolak. Ibu hamil di luar posyandu Anda.');
            }
        } elseif ($user->hasRole('orang_tua')) {
            if ($bumil->orang_tua_id !== $profile->id) {
                abort(403, 'Akses ditolak. Hanya pemilik data kehamilan yang diizinkan.');
            }
        }
    }
}
