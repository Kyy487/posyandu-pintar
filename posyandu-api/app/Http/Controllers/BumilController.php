<?php

namespace App\Http\Controllers;

use App\Models\Bumil;
use App\Models\Kader;
use App\Models\OrangTua;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class BumilController extends Controller
{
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
        $query = Bumil::with(['orangTua', 'posyandu']);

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
        $bumils = $query->paginate($perPage);

        return response()->json($bumils);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        
        $rules = [
            'nama' => 'required|string|max:150',
            'hpht' => 'required|date',
            'usia_kandungan_awal' => 'required|integer|min:0|max:50',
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

        $bumil = Bumil::create($data);

        return response()->json([
            'data' => $bumil->load(['orangTua', 'posyandu']),
            'message' => 'Data ibu hamil berhasil ditambahkan.'
        ], 201);
    }

    public function show($id)
    {
        $user = Auth::user();
        $bumil = Bumil::with(['orangTua', 'posyandu'])->findOrFail($id);

        if ($user->hasRole('kader')) {
            $kader = $this->getProfile();
            if (!$kader || $bumil->posyandu_id !== $kader->posyandu_id) {
                return response()->json(['message' => 'Akses ditolak. Ibu hamil berada di luar wilayah posyandu Anda.'], 403);
            }
        } elseif ($user->hasRole('orang_tua')) {
            $parent = $this->getProfile();
            if (!$parent || $bumil->orang_tua_id !== $parent->id) {
                return response()->json(['message' => 'Akses ditolak. Anda hanya dapat melihat data kehamilan Anda sendiri.'], 403);
            }
        } elseif (!$user->hasRole('super_admin')) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        return response()->json([
            'data' => $bumil
        ]);
    }
}
