<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabel Master Desa
        Schema::create('villages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('code', 10)->unique()->nullable(); // Kode kemendagri
            $table->string('name', 100);
            $table->timestamps();
            $table->softDeletes();
        });

        // 2. Tabel Master Posyandu
        Schema::create('posyandus', function (Blueprint $table) {
            $table->uuid('id')->primary();
            // Relasi ke desa
            $table->foreignUuid('village_id')->constrained('villages')->onDelete('restrict');
            $table->string('name', 100);
            $table->text('address')->nullable();
            $table->string('rw', 5);
            $table->string('rt', 5);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        // Drop dengan urutan terbalik dari pembuatannya
        Schema::dropIfExists('posyandus');
        Schema::dropIfExists('villages');
    }
};