<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Posyandu;
use App\Models\Kader;
use App\Models\OrangTua;
use App\Models\StandarWho;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Roles
        $adminRole = Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
        $kaderRole = Role::create(['name' => 'kader', 'guard_name' => 'web']);
        $parentRole = Role::create(['name' => 'orang_tua', 'guard_name' => 'web']);

        // 2. Default Users & Profile Relations
        // Super Admin
        $adminUser = User::create([
            'name' => 'Super Admin Posyandu',
            'email' => 'admin@posyandu.go.id',
            'password' => Hash::make('password'),
        ]);
        $adminUser->assignRole($adminRole);

        // Posyandu
        $posyandu = Posyandu::create([
            'nama' => 'Posyandu Melati',
            'wilayah' => 'Desa Mekarjaya',
            'alamat' => 'Jl. Raya Mekarjaya No. 12',
        ]);

        // Kader
        $kaderUser = User::create([
            'name' => 'Kader Siti',
            'email' => 'kader@posyandu.go.id',
            'password' => Hash::make('password'),
        ]);
        $kaderUser->assignRole($kaderRole);
        Kader::create([
            'posyandu_id' => $posyandu->id,
            'nama' => 'Kader Siti',
            'user_id' => $kaderUser->id,
            'no_hp' => '081234567890',
        ]);

        // Orang Tua
        $parentUser = User::create([
            'name' => 'Ibu Aminah',
            'email' => 'parent@posyandu.go.id',
            'password' => Hash::make('password'),
        ]);
        $parentUser->assignRole($parentRole);
        OrangTua::create([
            'nama' => 'Ibu Aminah',
            'user_id' => $parentUser->id,
            'no_hp' => '089876543210',
        ]);

        // 3. WHO Growth Standards Seeding (BB/U & TB/U for boys 'L' & girls 'P' from 0-60 months)
        $growthPoints = [
            'BB/U' => [
                'L' => [
                    0 => ['median' => 3.3, 'sd' => 0.40],
                    3 => ['median' => 6.4, 'sd' => 0.60],
                    6 => ['median' => 7.9, 'sd' => 0.80],
                    9 => ['median' => 8.9, 'sd' => 0.90],
                    12 => ['median' => 9.6, 'sd' => 1.00],
                    18 => ['median' => 10.9, 'sd' => 1.10],
                    24 => ['median' => 12.2, 'sd' => 1.20],
                    36 => ['median' => 14.3, 'sd' => 1.50],
                    48 => ['median' => 16.3, 'sd' => 1.80],
                    60 => ['median' => 18.3, 'sd' => 2.10],
                ],
                'P' => [
                    0 => ['median' => 3.2, 'sd' => 0.40],
                    3 => ['median' => 5.8, 'sd' => 0.60],
                    6 => ['median' => 7.3, 'sd' => 0.80],
                    9 => ['median' => 8.2, 'sd' => 0.90],
                    12 => ['median' => 8.9, 'sd' => 1.00],
                    18 => ['median' => 10.2, 'sd' => 1.10],
                    24 => ['median' => 11.5, 'sd' => 1.20],
                    36 => ['median' => 13.9, 'sd' => 1.50],
                    48 => ['median' => 15.5, 'sd' => 1.80],
                    60 => ['median' => 17.4, 'sd' => 2.10],
                ]
            ],
            'TB/U' => [
                'L' => [
                    0 => ['median' => 49.9, 'sd' => 2.00],
                    3 => ['median' => 59.8, 'sd' => 2.20],
                    6 => ['median' => 67.6, 'sd' => 2.40],
                    9 => ['median' => 72.0, 'sd' => 2.50],
                    12 => ['median' => 75.7, 'sd' => 2.60],
                    18 => ['median' => 82.3, 'sd' => 2.90],
                    24 => ['median' => 87.8, 'sd' => 3.10],
                    36 => ['median' => 96.1, 'sd' => 3.50],
                    48 => ['median' => 103.3, 'sd' => 4.00],
                    60 => ['median' => 110.0, 'sd' => 4.50],
                ],
                'P' => [
                    0 => ['median' => 49.1, 'sd' => 2.00],
                    3 => ['median' => 58.4, 'sd' => 2.20],
                    6 => ['median' => 65.7, 'sd' => 2.40],
                    9 => ['median' => 70.1, 'sd' => 2.50],
                    12 => ['median' => 74.0, 'sd' => 2.60],
                    18 => ['median' => 80.7, 'sd' => 2.90],
                    24 => ['median' => 86.4, 'sd' => 3.10],
                    36 => ['median' => 95.1, 'sd' => 3.50],
                    48 => ['median' => 102.7, 'sd' => 4.00],
                    60 => ['median' => 109.4, 'sd' => 4.50],
                ]
            ]
        ];

        foreach ($growthPoints as $indikator => $genders) {
            foreach ($genders as $gender => $points) {
                $monthKeys = array_keys($points);
                sort($monthKeys);

                for ($i = 0; $i < count($monthKeys) - 1; $i++) {
                    $startMonth = $monthKeys[$i];
                    $endMonth = $monthKeys[$i + 1];

                    $startMed = $points[$startMonth]['median'];
                    $startSd = $points[$startMonth]['sd'];
                    $endMed = $points[$endMonth]['median'];
                    $endSd = $points[$endMonth]['sd'];

                    for ($m = $startMonth; $m < $endMonth; $m++) {
                        // Linear interpolation
                        $fraction = ($m - $startMonth) / ($endMonth - $startMonth);
                        $interpMed = $startMed + $fraction * ($endMed - $startMed);
                        $interpSd = $startSd + $fraction * ($endSd - $startSd);

                        StandarWho::create([
                            'indikator' => $indikator,
                            'jenis_kelamin' => $gender,
                            'usia_bulan' => $m,
                            'median' => round($interpMed, 3),
                            'sd' => round($interpSd, 3),
                        ]);
                    }
                }

                // Add the final 60-month data point
                $lastMonth = end($monthKeys);
                StandarWho::create([
                    'indikator' => $indikator,
                    'jenis_kelamin' => $gender,
                    'usia_bulan' => $lastMonth,
                    'median' => $points[$lastMonth]['median'],
                    'sd' => $points[$lastMonth]['sd'],
                ]);
            }
        }
    }
}
