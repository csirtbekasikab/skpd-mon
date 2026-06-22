<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ── Auth Controllers ────────────────────────────────────────
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NotificationController;

// ── Admin Controllers ───────────────────────────────────────
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\PerangkatDaerahController;
use App\Http\Controllers\Api\Admin\PeriodeController;
use App\Http\Controllers\Api\Admin\IndikatorController;
use App\Http\Controllers\Api\Admin\UserManagementController;
use App\Http\Controllers\Api\Admin\JadwalController;
use App\Http\Controllers\Api\Admin\SkDocumentController;
use App\Http\Controllers\Api\Admin\LaporanController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\Admin\SliderController;
use App\Http\Controllers\Api\PublicController;

// ── Penilai Controllers ─────────────────────────────────────
use App\Http\Controllers\Api\Penilai\VerifikasiController;
use App\Http\Controllers\Api\Penilai\VisitasiController;
use App\Http\Controllers\Api\Penilai\PenilaianController;

// ── Peserta Controllers ─────────────────────────────────────
use App\Http\Controllers\Api\Peserta\SaqController;
use App\Http\Controllers\Api\Peserta\BuktiDukungController;
use App\Http\Controllers\Api\Peserta\KlarifikasiController;
use App\Http\Controllers\Api\Peserta\HasilEvaluasiController;
use App\Http\Controllers\Api\Peserta\RencanaPerbaikanController;
use App\Http\Controllers\Api\Peserta\DashboardController as PesertaDashboardController;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/registration/entities', [\App\Http\Controllers\Api\RegistrationController::class, 'getEntities']);
Route::post('/registration/register', [\App\Http\Controllers\Api\RegistrationController::class, 'register']);

// Public API (no auth required)
Route::prefix('public')->group(function () {
    Route::get('/settings', [PublicController::class, 'settings']);
    Route::get('/sliders', [PublicController::class, 'sliders']);
    Route::get('/ranking', [PublicController::class, 'ranking']);
    Route::get('/stats', [PublicController::class, 'stats']);
});

/*
|--------------------------------------------------------------------------
| Authenticated Routes (All Roles)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::put('/auth/password', [AuthController::class, 'changePassword']);

    // Notifications (all roles)
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    /*
    |--------------------------------------------------------------------------
    | Admin Routes (admin only)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Dashboard & Monitoring
        Route::get('/dashboard', [AdminDashboardController::class, 'index']);
        Route::get('/monitoring', [AdminDashboardController::class, 'monitoring']);

        // CRUD Perangkat Daerah
        Route::apiResource('perangkat-daerah', PerangkatDaerahController::class);

        // CRUD Periode
        Route::apiResource('periode', PeriodeController::class);

        // CRUD Indikator
        Route::apiResource('indikator', IndikatorController::class);
        Route::post('/indikator/duplicate', [IndikatorController::class, 'duplicate']);

        // Manage Users
        Route::apiResource('users', UserManagementController::class);
        Route::put('/users/{user}/toggle-active', [UserManagementController::class, 'toggleActive']);
        Route::put('/users/{user}/reset-password', [UserManagementController::class, 'resetPassword']);

        // Jadwal
        Route::apiResource('jadwal', JadwalController::class);

        // SK Document
        Route::apiResource('sk-document', SkDocumentController::class)->only(['index', 'store', 'destroy']);

        // Laporan
        Route::get('/laporan/ranking', [LaporanController::class, 'ranking']);
        Route::get('/laporan/summary', [LaporanController::class, 'summary']);

        // Admin also can access penilai features (override)
        Route::get('/verifikasi', [VerifikasiController::class, 'index']);
        Route::get('/verifikasi/{saq}', [VerifikasiController::class, 'show']);
        Route::post('/verifikasi/{saq}/verify', [VerifikasiController::class, 'verify']);
        Route::post('/verifikasi/{saq}/klarifikasi', [VerifikasiController::class, 'sendKlarifikasi']);

        Route::apiResource('visitasi', VisitasiController::class);
        Route::post('/visitasi/{visitasi}/items', [VisitasiController::class, 'saveItems']);

        Route::get('/penilaian', [PenilaianController::class, 'index']);
        Route::get('/penilaian/{saq}', [PenilaianController::class, 'show']);
        Route::post('/penilaian/{saq}/score', [PenilaianController::class, 'score']);
        Route::post('/penilaian/{nilai}/publish', [PenilaianController::class, 'publish']);

        // Settings
        Route::get('/settings', [SettingController::class, 'index']);
        Route::post('/settings', [SettingController::class, 'update']);

        // Sliders
        Route::apiResource('sliders', SliderController::class)->except(['show']);
    });

    /*
    |--------------------------------------------------------------------------
    | Penilai Routes (penilai + admin)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:penilai')->prefix('penilai')->group(function () {

        // Dashboard
        Route::get('/dashboard', function (Request $request) {
            $user = $request->user();
            $periodeAktif = \App\Models\Periode::aktif()->first();

            $data = ['user' => $user, 'periode_aktif' => $periodeAktif];

            if ($periodeAktif) {
                $data['saq_pending'] = \App\Models\Saq::where('periode_id', $periodeAktif->id)
                    ->whereIn('status', ['submitted', 'revision'])->count();

                $data['visitasi_assigned'] = \App\Models\Visitasi::where('periode_id', $periodeAktif->id)
                    ->whereHas('penilais', fn($q) => $q->where('penilai_id', $user->id))
                    ->where('status', '!=', 'selesai')->count();

                $data['total_dinilai'] = \App\Models\Nilai::where('periode_id', $periodeAktif->id)
                    ->where('dinilai_oleh', $user->id)->count();
            }

            return response()->json(['success' => true, 'data' => $data]);
        });

        // Verifikasi
        Route::get('/verifikasi', [VerifikasiController::class, 'index']);
        Route::get('/verifikasi/{saq}', [VerifikasiController::class, 'show']);
        Route::post('/verifikasi/{saq}/verify', [VerifikasiController::class, 'verify']);
        Route::post('/verifikasi/{saq}/klarifikasi', [VerifikasiController::class, 'sendKlarifikasi']);

        // Visitasi
        Route::get('/visitasi', [VisitasiController::class, 'index']);
        Route::get('/visitasi/{visitasi}', [VisitasiController::class, 'show']);
        Route::put('/visitasi/{visitasi}', [VisitasiController::class, 'update']);
        Route::post('/visitasi/{visitasi}/items', [VisitasiController::class, 'saveItems']);

        // Penilaian
        Route::get('/penilaian', [PenilaianController::class, 'index']);
        Route::get('/penilaian/{saq}', [PenilaianController::class, 'show']);
        Route::post('/penilaian/{saq}/score', [PenilaianController::class, 'score']);
        Route::post('/penilaian/{nilai}/publish', [PenilaianController::class, 'publish']);
    });

    /*
    |--------------------------------------------------------------------------
    | Peserta Routes (peserta + admin)
    |--------------------------------------------------------------------------
    */
    Route::middleware('role:peserta')->prefix('peserta')->group(function () {

        // Dashboard
        Route::get('/dashboard', [PesertaDashboardController::class, 'index']);

        // SAQ
        Route::get('/saq', [SaqController::class, 'index']);
        Route::post('/saq/{saq}/answers', [SaqController::class, 'saveAnswers']);
        Route::post('/saq/{saq}/submit', [SaqController::class, 'submit']);

        // Bukti Dukung
        Route::get('/saq/{saq}/bukti-dukung', [BuktiDukungController::class, 'index']);
        Route::post('/saq/{saq}/bukti-dukung', [BuktiDukungController::class, 'store']);
        Route::delete('/saq/{saq}/bukti-dukung/{buktiDukung}', [BuktiDukungController::class, 'destroy']);

        // Klarifikasi
        Route::get('/klarifikasi', [KlarifikasiController::class, 'index']);
        Route::post('/klarifikasi/{klarifikasi}/answer', [KlarifikasiController::class, 'answer']);

        // Hasil Evaluasi
        Route::get('/hasil', [HasilEvaluasiController::class, 'index']);
        Route::get('/hasil/{nilai}', [HasilEvaluasiController::class, 'show']);

        // Rencana Perbaikan
        Route::get('/rencana-perbaikan', [RencanaPerbaikanController::class, 'index']);
        Route::post('/rencana-perbaikan', [RencanaPerbaikanController::class, 'store']);
        Route::put('/rencana-perbaikan/{rencanaPerbaikan}', [RencanaPerbaikanController::class, 'update']);
    });
});
