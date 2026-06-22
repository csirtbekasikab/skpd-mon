<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nilais', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id');
            $table->uuid('perangkat_daerah_id');
            $table->uuid('saq_id')->nullable();
            $table->uuid('dinilai_oleh')->nullable(); // penilai/admin
            $table->decimal('skor_total', 8, 2)->default(0);
            $table->enum('kategori', [
                'sangat_informatif',
                'informatif',
                'cukup_informatif',
                'kurang_informatif',
                'tidak_informatif'
            ])->nullable();
            $table->integer('peringkat')->nullable();
            $table->text('rekomendasi')->nullable();
            $table->text('catatan_kelemahan')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('cascade');
            $table->foreign('perangkat_daerah_id')->references('id')->on('perangkat_daerahs')->onDelete('cascade');
            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('set null');
            $table->foreign('dinilai_oleh')->references('id')->on('users')->onDelete('set null');
            $table->unique(['periode_id', 'perangkat_daerah_id']);
        });

        Schema::create('nilai_details', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('nilai_id');
            $table->uuid('indikator_id');
            $table->decimal('skor', 8, 2)->default(0);
            $table->decimal('skor_saq', 8, 2)->default(0);       // dari SAQ
            $table->decimal('skor_verifikasi', 8, 2)->default(0); // dari verifikasi
            $table->decimal('skor_visitasi', 8, 2)->default(0);   // dari visitasi
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->foreign('nilai_id')->references('id')->on('nilais')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('cascade');
            $table->unique(['nilai_id', 'indikator_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nilai_details');
        Schema::dropIfExists('nilais');
    }
};
