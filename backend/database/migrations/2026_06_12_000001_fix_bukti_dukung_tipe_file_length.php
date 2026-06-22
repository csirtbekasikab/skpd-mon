<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bukti_dukungs', function (Blueprint $table) {
            $table->string('tipe_file', 100)->change(); // Increase from 20 to 100
        });
    }

    public function down(): void
    {
        Schema::table('bukti_dukungs', function (Blueprint $table) {
            $table->string('tipe_file', 20)->change();
        });
    }
};

// Made with Bob
