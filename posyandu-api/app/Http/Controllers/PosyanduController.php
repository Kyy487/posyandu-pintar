<?php

namespace App\Http\Controllers;

use App\Models\Posyandu;
use App\Models\Kader;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class PosyanduController extends Controller
{
    public function index()
    {
        $posyandus = Posyandu::all();
        return response()->json([
            'data' => $posyandus
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => 'required|string|max:150',
            'wilayah' => 'required|string|max:150',
            'alamat' => 'nullable|string',
        ]);

        $posyandu = Posyandu::create($data);

        return response()->json([
            'data' => $posyandu,
            'message' => 'Posyandu berhasil ditambahkan.'
        ], 201);
    }

    public function listKaders($id)
    {
        $posyandu = Posyandu::findOrFail($id);
        $kaders = Kader::with('user')->where('posyandu_id', $posyandu->id)->get();

        return response()->json([
            'data' => $kaders
        ]);
    }

    public function storeKader(Request $request)
    {
        $request->validate([
            'posyandu_id' => 'required|uuid|exists:posyandus,id',
            'nama' => 'required|string|max:150',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'no_hp' => 'nullable|string|max:20',
        ]);

        return DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->nama,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            $user->assignRole('kader');

            $kader = Kader::create([
                'posyandu_id' => $request->posyandu_id,
                'nama' => $request->nama,
                'user_id' => $user->id,
                'no_hp' => $request->no_hp,
            ]);

            return response()->json([
                'data' => $kader->load(['posyandu', 'user']),
                'message' => 'Kader berhasil didaftarkan.'
            ], 201);
        });
    }

    public function listParents()
    {
        // Helpful helper endpoint for kaders/admins to see list of registered parents
        $parents = \App\Models\OrangTua::all();
        return response()->json([
            'data' => $parents
        ]);
    }
}
