<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. posyandus
        Schema::create('posyandus', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nama', 150);
            $table->string('wilayah', 150); // kelurahan/desa
            $table->text('alamat')->nullable();
            $table->timestamps();
        });

        // 2. kaders
        Schema::create('kaders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('posyandu_id');
            $table->string('nama', 150);
            $table->uuid('user_id');
            $table->string('no_hp', 20)->nullable();
            $table->timestamps();

            $table->foreign('posyandu_id')->references('id')->on('posyandus')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        // 3. orang_tuas
        Schema::create('orang_tuas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nama', 150);
            $table->uuid('user_id');
            $table->string('no_hp', 20);
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        // 4. balitas
        Schema::create('balitas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('orang_tua_id');
            $table->uuid('posyandu_id');
            $table->string('nama', 150);
            $table->date('tanggal_lahir');
            $table->enum('jenis_kelamin', ['L', 'P']);
            $table->timestamps();

            $table->foreign('orang_tua_id')->references('id')->on('orang_tuas')->onDelete('cascade');
            $table->foreign('posyandu_id')->references('id')->on('posyandus')->onDelete('cascade');
        });

        // 5. bumils
        Schema::create('bumils', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('orang_tua_id');
            $table->uuid('posyandu_id');
            $table->string('nama', 150);
            $table->date('hpht');
            $table->integer('usia_kandungan_awal'); // dalam minggu
            $table->timestamps();

            $table->foreign('orang_tua_id')->references('id')->on('orang_tuas')->onDelete('cascade');
            $table->foreign('posyandu_id')->references('id')->on('posyandus')->onDelete('cascade');
        });

        // 6. pengukuran_balitas
        Schema::create('pengukuran_balitas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('balita_id');
            $table->uuid('kader_id');
            $table->date('tanggal');
            $table->decimal('berat_badan', 5, 2); // kg
            $table->decimal('tinggi_badan', 5, 2); // cm
            $table->decimal('lingkar_kepala', 5, 2)->nullable(); // cm
            $table->decimal('lila', 5, 2)->nullable(); // cm
            $table->timestamps();

            $table->foreign('balita_id')->references('id')->on('balitas')->onDelete('cascade');
            $table->foreign('kader_id')->references('id')->on('kaders')->onDelete('cascade');

            $table->index(['balita_id', 'tanggal']);
        });

        // 7. pengukuran_bumils
        Schema::create('pengukuran_bumils', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('bumil_id');
            $table->uuid('kader_id');
            $table->date('tanggal');
            $table->decimal('berat_badan', 5, 2); // kg
            $table->decimal('lila', 5, 2); // cm
            $table->integer('tekanan_darah_sistolik')->nullable();
            $table->integer('tekanan_darah_diastolik')->nullable();
            $table->decimal('hb', 4, 2)->nullable(); // g/dL
            $table->timestamps();

            $table->foreign('bumil_id')->references('id')->on('bumils')->onDelete('cascade');
            $table->foreign('kader_id')->references('id')->on('kaders')->onDelete('cascade');

            $table->index(['bumil_id', 'tanggal']);
        });

        // 8. skor_ais
        Schema::create('skor_ais', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('skorable_id');
            $table->string('skorable_type', 150);
            $table->string('kategori', 50); // BB/U, TB/U, LILA, dll
            $table->string('status', 50); // Normal, Stunting, dll
            $table->decimal('z_score', 4, 2)->nullable();
            $table->text('rekomendasi')->nullable();
            $table->enum('status_rekomendasi', ['pending', 'selesai', 'gagal'])->default('pending');
            $table->timestamps();

            $table->index(['skorable_id', 'skorable_type']);
        });

        // 9. standar_who
        Schema::create('standar_who', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('indikator', 50); // BB/U, TB/U, BB/TB, LILA
            $table->enum('jenis_kelamin', ['L', 'P']);
            $table->integer('usia_bulan');
            $table->decimal('median', 6, 3);
            $table->decimal('sd', 6, 3);
            $table->timestamps();

            $table->unique(['indikator', 'jenis_kelamin', 'usia_bulan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('standar_who');
        Schema::dropIfExists('skor_ais');
        Schema::dropIfExists('pengukuran_bumils');
        Schema::dropIfExists('pengukuran_balitas');
        Schema::dropIfExists('bumils');
        Schema::dropIfExists('balitas');
        Schema::dropIfExists('orang_tuas');
        Schema::dropIfExists('kaders');
        Schema::dropIfExists('posyandus');
    }
};
