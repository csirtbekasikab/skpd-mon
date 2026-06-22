<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('periodes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->integer('tahun');
            $table->string('nama');
            $table->text('deskripsi')->nullable();
            $table->enum('status', ['draft', 'aktif', 'selesai'])->default('draft');
            $table->date('tanggal_mulai_saq')->nullable();
            $table->date('tanggal_selesai_saq')->nullable();
            $table->date('tanggal_mulai_verifikasi')->nullable();
            $table->date('tanggal_selesai_verifikasi')->nullable();
            $table->date('tanggal_mulai_visitasi')->nullable();
            $table->date('tanggal_selesai_visitasi')->nullable();
            $table->date('tanggal_mulai_penilaian')->nullable();
            $table->date('tanggal_selesai_penilaian')->nullable();
            $table->timestamps();

            $table->unique(['tahun', 'nama']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('periodes');
    }
};
