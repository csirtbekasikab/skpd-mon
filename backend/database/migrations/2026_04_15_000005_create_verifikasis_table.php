<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('verifikasis', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('saq_id');
            $table->uuid('penilai_id');
            $table->enum('status', ['pending', 'valid', 'invalid', 'need_revision'])->default('pending');
            $table->text('catatan')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('cascade');
            $table->foreign('penilai_id')->references('id')->on('users')->onDelete('cascade');
        });

        Schema::create('klarifikasis', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('saq_id');
            $table->uuid('indikator_id')->nullable();
            $table->uuid('pengirim_id'); // penilai/admin who asks
            $table->uuid('penerima_id'); // peserta who responds
            $table->text('pertanyaan');
            $table->text('jawaban')->nullable();
            $table->enum('status', ['open', 'answered', 'closed'])->default('open');
            $table->timestamp('answered_at')->nullable();
            $table->timestamps();

            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('set null');
            $table->foreign('pengirim_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('penerima_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('klarifikasis');
        Schema::dropIfExists('verifikasis');
    }
};
