<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\OrangTua;
use App\Models\Kader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:150',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'no_hp' => 'required|string|max:20',
        ]);

        return DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            $user->assignRole('orang_tua');

            $orangTua = OrangTua::create([
                'nama' => $request->name,
                'user_id' => $user->id,
                'no_hp' => $request->no_hp,
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'data' => [
                    'user' => $user,
                    'profile' => $orangTua,
                    'role' => 'orang_tua',
                    'token' => $token,
                ],
                'message' => 'Registrasi berhasil.'
            ], 201);
        });
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Kredensial yang diberikan tidak cocok dengan catatan kami.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;
        $role = $user->getRoleNames()->first() ?? 'orang_tua';

        // Load profile based on role
        $profile = null;
        if ($role === 'kader') {
            $profile = Kader::where('user_id', $user->id)->first();
        } elseif ($role === 'orang_tua') {
            $profile = OrangTua::where('user_id', $user->id)->first();
        }

        return response()->json([
            'data' => [
                'user' => $user,
                'profile' => $profile,
                'role' => $role,
                'token' => $token,
            ],
            'message' => 'Login berhasil.'
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.'
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        $role = $user->getRoleNames()->first() ?? 'orang_tua';

        $profile = null;
        if ($role === 'kader') {
            $profile = Kader::with('posyandu')->where('user_id', $user->id)->first();
        } elseif ($role === 'orang_tua') {
            $profile = OrangTua::where('user_id', $user->id)->first();
        }

        return response()->json([
            'data' => [
                'user' => $user,
                'profile' => $profile,
                'role' => $role,
            ]
        ]);
    }
}
