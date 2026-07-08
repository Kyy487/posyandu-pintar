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
        Schema::create('users', function (Blueprint $table) {
        $table->uuid('id')->primary();
        $table->foreignUuid('posyandu_id')->nullable();
        
        $table->string('name', 150);
        // Nomor telepon sekarang menjadi UNIQUE dan WAJIB
        $table->string('phone_number', 20)->unique(); 
        
        // Email dan Password dibuat nullable (opsional) untuk memfasilitasi Superadmin
        $table->string('email', 100)->unique()->nullable();
        $table->string('password')->nullable();
        
        // Kolom tambahan untuk sistem OTP
        $table->string('otp_code', 6)->nullable();
        $table->timestamp('otp_expires_at')->nullable();
        
        $table->boolean('is_active')->default(true);
        $table->rememberToken();
        $table->timestamps();
        $table->softDeletes();
        
        $table->index('posyandu_id');
    });

        // Tabel bawaan Laravel untuk reset password
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // Tabel session (diperlukan meskipun kita pakai Sanctum, untuk kompatibilitas sistem)
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignUuid('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};