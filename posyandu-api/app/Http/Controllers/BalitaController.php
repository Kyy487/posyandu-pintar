<?php

namespace App\Http\Controllers;

use App\Models\Balita;
use App\Models\Kader;
use App\Models\OrangTua;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class BalitaController extends Controller
{
    use AuthorizesRequests;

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

    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Balita::with(['orangTua', 'posyandu']);

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader) {
                return response()->json(['message' => 'Profil kader tidak ditemukan.'], 403);
            }
            $query->where('posyandu_id', $kader->posyandu_id);
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent) {
                return response()->json(['message' => 'Profil orang tua tidak ditemukan.'], 403);
            }
            $query->where('orang_tua_id', $parent->id);
        } elseif (!$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $perPage = $request->query('per_page', 20);
        $balitas = $query->paginate($perPage);

        return response()->json($balitas);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        
        $rules = [
            'nama' => 'required|string|max:150',
            'tanggal_lahir' => 'required|date',
            'jenis_kelamin' => 'required|in:L,P',
        ];

        if ($user->hasRole('super_admin')) {
            $rules['orang_tua_id'] = 'required|uuid|exists:orang_tuas,id';
            $rules['posyandu_id'] = 'required|uuid|exists:posyandus,id';
        } elseif ($user->hasRole('kader')) {
            $rules['orang_tua_id'] = 'required|uuid|exists:orang_tuas,id';
        } else {
            // Parent
            $rules['posyandu_id'] = 'required|uuid|exists:posyandus,id';
        }

        $data = $request->validate($rules);

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader) {
                return response()->json(['message' => 'Profil kader tidak ditemukan.'], 403);
            }
            $data['posyandu_id'] = $kader->posyandu_id;
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent) {
                return response()->json(['message' => 'Profil orang tua tidak ditemukan.'], 403);
            }
            $data['orang_tua_id'] = $parent->id;
        }

        $balita = Balita::create($data);

        return response()->json([
            'data' => $balita->load(['orangTua', 'posyandu']),
            'message' => 'Data balita berhasil ditambahkan.'
        ], 201);
    }

    public function show($id)
    {
        $user = Auth::user();
        $balita = Balita::with(['orangTua', 'posyandu'])->findOrFail($id);

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $balita->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak. Balita berada di luar wilayah posyandu Anda.'], 403);
            }
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent || $balita->orang_tua_id !== $parent->id) {
                return response()->json(['message' => 'Akses ditolak. Anda hanya dapat melihat data anak Anda sendiri.'], 403);
            }
        } elseif (!$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        return response()->json([
            'data' => $balita
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = Auth::user();
        $balita = Balita::findOrFail($id);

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

        $rules = [
            'nama' => 'sometimes|required|string|max:150',
            'tanggal_lahir' => 'sometimes|required|date',
            'jenis_kelamin' => 'sometimes|required|in:L,P',
        ];

        if ($user->hasRole('super_admin')) {
            $rules['orang_tua_id'] = 'sometimes|required|uuid|exists:orang_tuas,id';
            $rules['posyandu_id'] = 'sometimes|required|uuid|exists:posyandus,id';
        }

        $data = $request->validate($rules);
        $balita->update($data);

        return response()->json([
            'data' => $balita->load(['orangTua', 'posyandu']),
            'message' => 'Data balita berhasil diperbarui.'
        ]);
    }
}
