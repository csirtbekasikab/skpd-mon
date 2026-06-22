<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Jadwal pelaksanaan
        Schema::create('jadwals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id');
            $table->string('nama_kegiatan');
            $table->text('deskripsi')->nullable();
            $table->enum('fase', ['persiapan', 'saq', 'verifikasi', 'visitasi', 'penilaian', 'tindak_lanjut', 'pelaporan']);
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai');
            $table->enum('status', ['belum_mulai', 'berlangsung', 'selesai'])->default('belum_mulai');
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('cascade');
        });

        // SK / Pedoman Teknis
        Schema::create('sk_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id')->nullable();
            $table->string('nomor_sk')->nullable();
            $table->string('judul');
            $table->text('deskripsi')->nullable();
            $table->string('file_path');
            $table->string('tipe_dokumen', 50)->default('sk'); // sk, pedoman, surat_edaran
            $table->date('tanggal_terbit')->nullable();
            $table->uuid('uploaded_by')->nullable();
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('set null');
            $table->foreign('uploaded_by')->references('id')->on('users')->onDelete('set null');
        });

        // Rencana perbaikan (tindak lanjut peserta)
        Schema::create('rencana_perbaikans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('nilai_id');
            $table->uuid('perangkat_daerah_id');
            $table->uuid('indikator_id')->nullable();
            $table->text('rencana_aksi');
            $table->text('target')->nullable();
            $table->date('deadline')->nullable();
            $table->enum('status', ['draft', 'submitted', 'reviewed'])->default('draft');
            $table->text('progress')->nullable();
            $table->timestamps();

            $table->foreign('nilai_id')->references('id')->on('nilais')->onDelete('cascade');
            $table->foreign('perangkat_daerah_id')->references('id')->on('perangkat_daerahs')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('set null');
        });

        // Activity log / audit trail
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id')->nullable();
            $table->string('action'); // create, update, delete, login, etc
            $table->string('model_type')->nullable();
            $table->uuid('model_id')->nullable();
            $table->text('description')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->index(['model_type', 'model_id']);
        });

        // Notifications
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id');
            $table->string('judul');
            $table->text('pesan');
            $table->string('tipe', 50)->default('info'); // info, warning, success, error
            $table->string('link')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->index(['user_id', 'is_read']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('rencana_perbaikans');
        Schema::dropIfExists('sk_documents');
        Schema::dropIfExists('jadwals');
    }
};
