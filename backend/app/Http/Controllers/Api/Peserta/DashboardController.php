<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Periode;
use App\Models\Saq;
use App\Models\Klarifikasi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $pdId = $user->perangkat_daerah_id;

        $periodeAktif = Periode::aktif()->first();
        $data = [
            'user' => $user->load('perangkatDaerah'),
            'periode_aktif' => $periodeAktif,
        ];

        if ($periodeAktif && $pdId) {
            $saq = Saq::where('periode_id', $periodeAktif->id)
                ->where('perangkat_daerah_id', $pdId)
                ->first();

            $data['saq'] = $saq;
            $data['progress'] = $saq ? $saq->progress_persen : 0;
            $data['status_saq'] = $saq ? $saq->status : 'belum_mulai';

            $data['klarifikasi_pending'] = Klarifikasi::where('penerima_id', $user->id)
                ->where('status', 'open')
                ->count();

            $data['jadwal'] = $periodeAktif->jadwals()->orderBy('tanggal_mulai')->get();
        }

        $data['notifications'] = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        return response()->json(['success' => true, 'data' => $data]);
    }
}
