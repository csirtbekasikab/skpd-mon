<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perangkat_daerahs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('kode', 50)->unique();
            $table->string('nama');
            $table->string('singkatan', 50)->nullable();
            $table->enum('kategori', [
                'sekretariat_daerah',
                'perangkat_daerah',
                'kecamatan',
                'kelurahan'
            ])->default('perangkat_daerah');
            $table->uuid('parent_id')->nullable();
            $table->text('alamat')->nullable();
            $table->string('telepon', 20)->nullable();
            $table->string('email')->nullable();
            $table->string('website')->nullable();
            $table->string('nama_kepala')->nullable();
            $table->string('nip_kepala', 30)->nullable();
            $table->string('nama_ppid')->nullable();
            $table->string('nip_ppid', 30)->nullable();
            $table->string('logo')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('parent_id')->references('id')->on('perangkat_daerahs')->onDelete('set null');
        });

        // Add foreign key to users after perangkat_daerahs exists
        Schema::table('users', function (Blueprint $table) {
            $table->foreign('perangkat_daerah_id')
                  ->references('id')
                  ->on('perangkat_daerahs')
                  ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['perangkat_daerah_id']);
        });
        Schema::dropIfExists('perangkat_daerahs');
    }
};
