<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Reset cached roles and permissions (Wajib untuk Spatie)
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // 2. Buat Role Standar Sistem
        $roles = ['superadmin', 'bidan_desa', 'kader_posyandu', 'keluarga'];
        foreach ($roles as $role) {
            Role::create(['name' => $role]);
        }

        // 3. Buat Data Dummy Wilayah & Posyandu
        $villageId = Str::uuid();
        DB::table('villages')->insert([
            'id' => $villageId,
            'code' => '32.73.01', // Contoh kode
            'name' => 'Desa Cisaladah',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $posyanduId = Str::uuid();
        DB::table('posyandus')->insert([
            'id' => $posyanduId,
            'village_id' => $villageId,
            'name' => 'Posyandu Melati I',
            'address' => 'Balai RT 01 RW 10',
            'rw' => '010',
            'rt' => '001',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 4. Buat Akun Superadmin
        $superadmin = User::create([
            'name' => 'System Superadmin',
            'phone_number' => '081234567890', // Ini yang akan dipakai login
            'email' => 'admin@posyandupintar.id', // Opsional
            'password' => Hash::make('password123'), // Superadmin bisa tetap punya opsi password bypass
            'posyandu_id' => null,
            'is_active' => true,
        ]);
        
        // 5. Assign Role ke Superadmin
        $superadmin->assignRole('superadmin');
    }
}