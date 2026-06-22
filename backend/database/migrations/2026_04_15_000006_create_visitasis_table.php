<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('visitasis', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id');
            $table->uuid('perangkat_daerah_id');
            $table->uuid('saq_id')->nullable();
            $table->date('tanggal_visitasi');
            $table->time('jam_mulai')->nullable();
            $table->time('jam_selesai')->nullable();
            $table->enum('status', ['dijadwalkan', 'berlangsung', 'selesai', 'dibatalkan'])->default('dijadwalkan');
            $table->text('catatan_umum')->nullable();
            $table->text('kesimpulan')->nullable();
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('cascade');
            $table->foreign('perangkat_daerah_id')->references('id')->on('perangkat_daerahs')->onDelete('cascade');
            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('set null');
        });

        // Tim penilai yang ditugaskan ke visitasi
        Schema::create('visitasi_penilais', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('visitasi_id');
            $table->uuid('penilai_id');
            $table->string('peran', 50)->default('anggota'); // ketua, anggota
            $table->timestamps();

            $table->foreign('visitasi_id')->references('id')->on('visitasis')->onDelete('cascade');
            $table->foreign('penilai_id')->references('id')->on('users')->onDelete('cascade');
            $table->unique(['visitasi_id', 'penilai_id']);
        });

        // Checklist item per visitasi
        Schema::create('visitasi_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('visitasi_id');
            $table->uuid('indikator_id');
            $table->boolean('tersedia')->default(false);
            $table->text('kondisi')->nullable();
            $table->text('catatan')->nullable();
            $table->string('foto')->nullable(); // path to photo evidence
            $table->timestamps();

            $table->foreign('visitasi_id')->references('id')->on('visitasis')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('visitasi_items');
        Schema::dropIfExists('visitasi_penilais');
        Schema::dropIfExists('visitasis');
    }
};
