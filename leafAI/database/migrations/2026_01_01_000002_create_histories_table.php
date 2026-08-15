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
        Schema::create('histories', function (Blueprint $table) {
            $table->id();

            // Foreign Key untuk menghubungkan history dengan tabel user (siapa yang upload)
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->onDelete('cascade');

            // Kolom untuk menampung data hasil deteksi Android
            $table->string('label');         // Menyimpan nama penyakit/daun (misal: "Apple Scab")
            $table->string('confidence');    // Menyimpan tingkat akurasi (misal: "98.5%")
            $table->string('image_path');    // Menyimpan path lokasi gambar di server (misal: "public/scans/foto_123.jpg")

            $table->timestamps();            // Otomatis mencatat waktu saat di-upload (created_at)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('histories');
    }
};
