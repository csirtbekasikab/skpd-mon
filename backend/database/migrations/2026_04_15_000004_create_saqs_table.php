<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saqs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('periode_id');
            $table->uuid('perangkat_daerah_id');
            $table->uuid('submitted_by')->nullable(); // user who submitted
            $table->enum('status', ['draft', 'submitted', 'revision', 'verified', 'scored'])->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->text('catatan')->nullable();
            $table->decimal('progress_persen', 5, 2)->default(0);
            $table->timestamps();

            $table->foreign('periode_id')->references('id')->on('periodes')->onDelete('cascade');
            $table->foreign('perangkat_daerah_id')->references('id')->on('perangkat_daerahs')->onDelete('cascade');
            $table->foreign('submitted_by')->references('id')->on('users')->onDelete('set null');
            $table->unique(['periode_id', 'perangkat_daerah_id']);
        });

        Schema::create('saq_answers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('saq_id');
            $table->uuid('indikator_id');
            $table->text('jawaban')->nullable();
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('cascade');
            $table->unique(['saq_id', 'indikator_id']);
        });

        Schema::create('bukti_dukungs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('saq_id');
            $table->uuid('indikator_id');
            $table->uuid('saq_answer_id')->nullable();
            $table->string('nama_file');
            $table->string('path');
            $table->string('tipe_file', 20); // pdf, jpg, png, doc, etc
            $table->integer('ukuran')->default(0); // in bytes
            $table->text('keterangan')->nullable();
            $table->uuid('uploaded_by')->nullable();
            $table->timestamps();

            $table->foreign('saq_id')->references('id')->on('saqs')->onDelete('cascade');
            $table->foreign('indikator_id')->references('id')->on('indikators')->onDelete('cascade');
            $table->foreign('saq_answer_id')->references('id')->on('saq_answers')->onDelete('set null');
            $table->foreign('uploaded_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bukti_dukungs');
        Schema::dropIfExists('saq_answers');
        Schema::dropIfExists('saqs');
    }
};
