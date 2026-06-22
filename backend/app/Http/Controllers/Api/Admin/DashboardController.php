<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Saq;
use App\Models\Nilai;
use App\Models\Periode;
use App\Models\PerangkatDaerah;
use App\Models\User;
use App\Models\Visitasi;
use App\Models\Verifikasi;
use App\Models\Klarifikasi;
use App\Models\Notification;
use App\Models\Jadwal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get admin dashboard statistics
     */
    public function index(Request $request): JsonResponse
    {
        $periodeId = $request->query('periode_id');
        $periodeAktif = $periodeId
            ? Periode::find($periodeId)
            : Periode::aktif()->first();

        $stats = [
            'total_perangkat_daerah' => PerangkatDaerah::where('is_active', true)->count(),
            'total_penilai' => User::penilai()->active()->count(),
            'total_peserta' => User::peserta()->active()->count(),
            'periode_aktif' => $periodeAktif,
        ];

        if ($periodeAktif) {
            $saqStats = Saq::where('periode_id', $periodeAktif->id)
                ->selectRaw("
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
                    SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as submitted,
                    SUM(CASE WHEN status = 'revision' THEN 1 ELSE 0 END) as revision,
                    SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) as verified,
                    SUM(CASE WHEN status = 'scored' THEN 1 ELSE 0 END) as scored,
                    AVG(progress_persen) as avg_progress
                ")->first();

            $stats['saq'] = $saqStats;

            $stats['verifikasi'] = [
                'total' => Verifikasi::whereHas('saq', fn($q) => $q->where('periode_id', $periodeAktif->id))->count(),
                'valid' => Verifikasi::where('status', 'valid')->whereHas('saq', fn($q) => $q->where('periode_id', $periodeAktif->id))->count(),
                'pending' => Verifikasi::where('status', 'pending')->whereHas('saq', fn($q) => $q->where('periode_id', $periodeAktif->id))->count(),
            ];

            $stats['visitasi'] = [
                'total' => Visitasi::where('periode_id', $periodeAktif->id)->count(),
                'selesai' => Visitasi::where('periode_id', $periodeAktif->id)->where('status', 'selesai')->count(),
                'dijadwalkan' => Visitasi::where('periode_id', $periodeAktif->id)->where('status', 'dijadwalkan')->count(),
            ];

            $stats['nilai'] = [
                'total' => Nilai::where('periode_id', $periodeAktif->id)->count(),
                'published' => Nilai::where('periode_id', $periodeAktif->id)->where('is_published', true)->count(),
            ];

            // Kategori breakdown by perangkat daerah
            $stats['kategori_breakdown'] = PerangkatDaerah::where('is_active', true)
                ->selectRaw("kategori, COUNT(*) as count")
                ->groupBy('kategori')
                ->get()
                ->map(fn($item) => ['kategori' => $item->kategori, 'count' => $item->count]);

            // Get jadwal/timeline for current periode
            $stats['jadwal'] = Jadwal::where('periode_id', $periodeAktif->id)
                ->orderBy('tanggal_mulai')
                ->get()
                ->map(function($j) {
                    $now = now();
                    $status = 'Mendatang';
                    $color = 'border-gray-300 bg-gray-50';
                    
                    if ($now->between($j->tanggal_mulai, $j->tanggal_selesai)) {
                        $status = 'Berlangsung';
                        $color = 'border-blue-500 bg-blue-50';
                    } elseif ($now->gt($j->tanggal_selesai)) {
                        $status = 'Selesai';
                        $color = 'border-emerald-500 bg-emerald-50';
                    }
                    
                    return [
                        'id' => $j->id,
                        'fase' => $j->nama_kegiatan,
                        'tanggal' => $j->tanggal_mulai->format('d M') . ' - ' . $j->tanggal_selesai->format('d M'),
                        'status' => $status,
                        'color' => $color,
                    ];
                });
        }

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Monitoring SAQ progress real-time data
     */
    public function monitoring(Request $request): JsonResponse
    {
        $periodeId = $request->query('periode_id');
        $periodeAktif = $periodeId
            ? Periode::findOrFail($periodeId)
            : Periode::aktif()->firstOrFail();

        $saqs = Saq::with(['perangkatDaerah', 'submittedBy'])
            ->where('periode_id', $periodeAktif->id)
            ->orderBy('progress_persen', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'periode' => $periodeAktif,
                'saqs' => $saqs,
            ],
        ]);
    }
}
