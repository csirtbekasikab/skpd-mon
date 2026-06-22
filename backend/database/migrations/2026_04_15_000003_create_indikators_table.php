<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('indikators', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id');
            $table->string('kode', 20);
            $table->string('nama');
            $table->text('deskripsi')->nullable();
            $table->text('standar_bukti')->nullable();
            $table->string('kategori')->nullable(); // e.g. "Pengumuman", "Layanan", "Tata Kelola"
            $table->string('kategori_badan')->nullable(); // e.g. "sekolah", "puskesmas"
            $table->decimal('bobot', 5, 2)->default(1.00);
            $table->integer('skor_maksimal')->default(100);
            $table->integer('urutan')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('cascade');
            $table->unique(['periode_id', 'kode', 'kategori_badan'], 'uid_periode_kode_kategori');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('indikators');
    }
};
