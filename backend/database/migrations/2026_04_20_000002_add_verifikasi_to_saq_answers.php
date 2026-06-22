<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('saq_answers', function (Blueprint $table) {
            $table->string('verifikasi_status')->nullable()->after('keterangan'); // valid, invalid, need_revision
            $table->text('verifikasi_catatan')->nullable()->after('verifikasi_status');
            $table->uuid('verified_by')->nullable()->after('verifikasi_catatan');
            $table->timestamp('verified_at')->nullable()->after('verified_by');
            $table->foreign('verified_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('saq_answers', function (Blueprint $table) {
            $table->dropForeign(['verified_by']);
            $table->dropColumn(['verifikasi_status', 'verifikasi_catatan', 'verified_by', 'verified_at']);
        });
    }
};
