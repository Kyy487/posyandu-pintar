<?php

namespace Tests\Feature;

use App\Models\Balita;
use App\Models\Bumil;
use App\Models\Kader;
use App\Models\OrangTua;
use App\Models\Posyandu;
use App\Models\SkorAi;
use App\Models\StandarWho;
use App\Models\User;
use App\Jobs\GenerateRekomendasiJob;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Queue;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class PosyanduApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Create Roles
        Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
        Role::create(['name' => 'kader', 'guard_name' => 'web']);
        Role::create(['name' => 'orang_tua', 'guard_name' => 'web']);

        // 2. Create WHO standard values
        StandarWho::create([
            'indikator' => 'BB/U',
            'jenis_kelamin' => 'L',
            'usia_bulan' => 12,
            'median' => 9.6,
            'sd' => 1.0,
        ]);
        StandarWho::create([
            'indikator' => 'TB/U',
            'jenis_kelamin' => 'L',
            'usia_bulan' => 12,
            'median' => 75.7,
            'sd' => 2.6,
        ]);
    }

    public function test_parent_registration_and_login()
    {
        // Test Register
        $registerResponse = $this->postJson('/api/auth/register', [
            'name' => 'Ibu Budi',
            'email' => 'ibubudi@gmail.com',
            'password' => 'password123',
            'no_hp' => '0812345678',
        ]);

        $registerResponse->assertStatus(201)
            ->assertJsonPath('message', 'Registrasi berhasil.')
            ->assertJsonStructure([
                'data' => ['user', 'profile', 'role', 'token']
            ]);

        $this->assertDatabaseHas('users', ['email' => 'ibubudi@gmail.com']);
        $this->assertDatabaseHas('orang_tuas', ['nama' => 'Ibu Budi', 'no_hp' => '0812345678']);

        // Test Login
        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'ibubudi@gmail.com',
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonPath('data.role', 'orang_tua')
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_kader_scoping_restrictions()
    {
        // 1. Setup two Posyandus
        $posyanduA = Posyandu::create(['nama' => 'Posyandu A', 'wilayah' => 'Sektor A']);
        $posyanduB = Posyandu::create(['nama' => 'Posyandu B', 'wilayah' => 'Sektor B']);

        // 2. Setup Kader for Posyandu A
        $kaderUser = User::create([
            'name' => 'Kader A',
            'email' => 'kader_a@gmail.com',
            'password' => Hash::make('password123'),
        ]);
        $kaderUser->assignRole('kader');
        $kaderA = Kader::create([
            'posyandu_id' => $posyanduA->id,
            'nama' => 'Kader A',
            'user_id' => $kaderUser->id,
        ]);

        // 3. Setup Balita at Posyandu B (belongs to Posyandu B, parent is Ibu B)
        $parentUser = User::create([
            'name' => 'Ibu B',
            'email' => 'ibub@gmail.com',
            'password' => Hash::make('password123'),
        ]);
        $parentB = OrangTua::create([
            'nama' => 'Ibu B',
            'user_id' => $parentUser->id,
            'no_hp' => '08222',
        ]);
        $balitaB = Balita::create([
            'orang_tua_id' => $parentB->id,
            'posyandu_id' => $posyanduB->id,
            'nama' => 'Anak B',
            'tanggal_lahir' => now()->subYear(),
            'jenis_kelamin' => 'L',
        ]);

        // 4. Kader A logs in and attempts to access/measure Balita B (at Posyandu B)
        $token = $kaderUser->createToken('test_token')->plainTextToken;

        // Try to view Balita B details
        $viewResponse = $this->withHeaders(['Authorization' => "Bearer $token"])
            ->getJson("/api/balitas/{$balitaB->id}");
        $viewResponse->assertStatus(403);

        // Try to input measurement for Balita B
        $measureResponse = $this->withHeaders(['Authorization' => "Bearer $token"])
            ->postJson("/api/balitas/{$balitaB->id}/pengukuran", [
                'tanggal' => now()->format('Y-m-d'),
                'berat_badan' => 8.5,
                'tinggi_badan' => 74.0,
            ]);
        $measureResponse->assertStatus(403);
    }

    public function test_parent_privacy_restrictions()
    {
        // 1. Setup clinic
        $posyandu = Posyandu::create(['nama' => 'Posyandu Indah', 'wilayah' => 'Sektor 1']);

        // 2. Setup Parent A and their Balita A
        $userA = User::create(['name' => 'Ibu A', 'email' => 'ibua@gmail.com', 'password' => Hash::make('password')]);
        $userA->assignRole('orang_tua');
        $parentA = OrangTua::create(['nama' => 'Ibu A', 'user_id' => $userA->id, 'no_hp' => '081']);
        $balitaA = Balita::create([
            'orang_tua_id' => $parentA->id,
            'posyandu_id' => $posyandu->id,
            'nama' => 'Anak A',
            'tanggal_lahir' => now()->subYear(),
            'jenis_kelamin' => 'L',
        ]);

        // 3. Setup Parent B and their Balita B
        $userB = User::create(['name' => 'Ibu B', 'email' => 'ibub@gmail.com', 'password' => Hash::make('password')]);
        $userB->assignRole('orang_tua');
        $parentB = OrangTua::create(['nama' => 'Ibu B', 'user_id' => $userB->id, 'no_hp' => '082']);
        $balitaB = Balita::create([
            'orang_tua_id' => $parentB->id,
            'posyandu_id' => $posyandu->id,
            'nama' => 'Anak B',
            'tanggal_lahir' => now()->subYear(),
            'jenis_kelamin' => 'L',
        ]);

        // 4. Parent A logs in
        $tokenA = $userA->createToken('test_token')->plainTextToken;

        // Try to access child A (success)
        $this->withHeaders(['Authorization' => "Bearer $tokenA"])
            ->getJson("/api/balitas/{$balitaA->id}")
            ->assertStatus(200);

        // Try to access child B (fails with 403 Forbidden)
        $this->withHeaders(['Authorization' => "Bearer $tokenA"])
            ->getJson("/api/balitas/{$balitaB->id}")
            ->assertStatus(403);
    }

    public function test_measurement_triggers_zscore_and_dispatches_ai_job()
    {
        Queue::fake();

        // 1. Setup Clinic and Kader
        $posyandu = Posyandu::create(['nama' => 'Posyandu Melati', 'wilayah' => 'Desa A']);
        $kaderUser = User::create(['name' => 'Kader M', 'email' => 'kaderm@gmail.com', 'password' => Hash::make('password')]);
        $kaderUser->assignRole('kader');
        $kader = Kader::create(['posyandu_id' => $posyandu->id, 'nama' => 'Kader M', 'user_id' => $kaderUser->id]);

        // 2. Setup Parent & Balita
        $parentUser = User::create(['name' => 'Ibu M', 'email' => 'ibum@gmail.com', 'password' => Hash::make('password')]);
        $parent = OrangTua::create(['nama' => 'Ibu M', 'user_id' => $parentUser->id, 'no_hp' => '081']);
        
        // Born exactly 12 months ago
        $balita = Balita::create([
            'orang_tua_id' => $parent->id,
            'posyandu_id' => $posyandu->id,
            'nama' => 'Anak M',
            'tanggal_lahir' => now()->subMonths(12)->format('Y-m-d'),
            'jenis_kelamin' => 'L',
        ]);

        $token = $kaderUser->createToken('test_token')->plainTextToken;

        // 3. Post Measurement
        $response = $this->withHeaders(['Authorization' => "Bearer $token"])
            ->postJson("/api/balitas/{$balita->id}/pengukuran", [
                'tanggal' => now()->format('Y-m-d'),
                'berat_badan' => 8.6, // Z = (8.6 - 9.6) / 1.0 = -1.0
                'tinggi_badan' => 75.7, // Z = (75.7 - 75.7) / 2.6 = 0.0
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.skor.status', 'Normal')
            ->assertJsonPath('data.skor.z_score', -1);

        // Verify measurement is saved
        $this->assertDatabaseHas('pengukuran_balitas', [
            'balita_id' => $balita->id,
            'berat_badan' => 8.60,
            'tinggi_badan' => 75.70,
        ]);

        // Verify two SkorAi records are created: BB/U and TB/U
        $this->assertDatabaseHas('skor_ais', [
            'kategori' => 'BB/U',
            'status' => 'Normal',
            'z_score' => -1.0,
            'status_rekomendasi' => 'pending'
        ]);

        $this->assertDatabaseHas('skor_ais', [
            'kategori' => 'TB/U',
            'status' => 'Normal',
            'z_score' => 0.0,
            'status_rekomendasi' => 'pending'
        ]);

        // Verify background jobs were dispatched
        Queue::assertPushed(GenerateRekomendasiJob::class, 2);
    }

    public function test_ai_job_fallback_graceful()
    {
        // 1. Create a measurement and SkorAi record manually
        $posyandu = Posyandu::create(['nama' => 'P', 'wilayah' => 'W']);
        $kaderUser = User::create(['name' => 'K', 'email' => 'k@gmail.com', 'password' => Hash::make('p')]);
        $kader = Kader::create(['posyandu_id' => $posyandu->id, 'nama' => 'K', 'user_id' => $kaderUser->id]);
        $parentUser = User::create(['name' => 'P', 'email' => 'p@gmail.com', 'password' => Hash::make('p')]);
        $parent = OrangTua::create(['nama' => 'P', 'user_id' => $parentUser->id, 'no_hp' => '123']);
        $balita = Balita::create(['orang_tua_id' => $parent->id, 'posyandu_id' => $posyandu->id, 'nama' => 'A', 'tanggal_lahir' => now()->subYear(), 'jenis_kelamin' => 'L']);

        $pengukuran = \App\Models\PengukuranBalita::create([
            'balita_id' => $balita->id,
            'kader_id' => $kader->id,
            'tanggal' => now(),
            'berat_badan' => 8.5,
            'tinggi_badan' => 75.0,
        ]);

        $skor = SkorAi::create([
            'skorable_id' => $pengukuran->id,
            'skorable_type' => \App\Models\PengukuranBalita::class,
            'kategori' => 'BB/U',
            'status' => 'Kurang',
            'z_score' => -2.5,
            'status_rekomendasi' => 'pending',
        ]);

        // Ensure ANTHROPIC_API_KEY is empty/invalid to trigger fallback logic
        putenv('ANTHROPIC_API_KEY=');

        // 2. Dispatch and run the job synchronously
        $job = new GenerateRekomendasiJob($skor->id);
        $job->handle(new \App\Services\AiRecommendationService());

        // 3. Verify it completed gracefully as 'gagal' but filled the fallback recommendation
        $skor->refresh();
        $this->assertEquals('gagal', $skor->status_rekomendasi);
        $this->assertNotEmpty($skor->rekomendasi);
        $this->assertStringContainsString('Berat badan anak Anda di bawah rentang normal', $skor->rekomendasi);
    }
}
