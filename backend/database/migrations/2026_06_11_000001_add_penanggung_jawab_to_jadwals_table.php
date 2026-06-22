<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Add penanggung_jawab column
        Schema::table('jadwals', function (Blueprint $table) {
            $table->string('penanggung_jawab')->nullable()->after('status');
        });

        // Update fase enum to include 'pengisian_saq'
        DB::statement("ALTER TABLE jadwals MODIFY COLUMN fase ENUM('persiapan', 'pengisian_saq', 'saq', 'verifikasi', 'visitasi', 'penilaian', 'tindak_lanjut', 'pelaporan')");
    }

    public function down(): void
    {
        Schema::table('jadwals', function (Blueprint $table) {
            $table->dropColumn('penanggung_jawab');
        });

        // Revert fase enum
        DB::statement("ALTER TABLE jadwals MODIFY COLUMN fase ENUM('persiapan', 'saq', 'verifikasi', 'visitasi', 'penilaian', 'tindak_lanjut', 'pelaporan')");
    }
};

// Made with Bob
