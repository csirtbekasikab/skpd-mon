<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Nilai;
use App\Models\Periode;
use App\Models\PerangkatDaerah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    /**
     * Dashboard kepatuhan - ranking seluruh PD
     */
    public function ranking(Request $request): JsonResponse
    {
        $periodeId = $request->query('periode_id');
        $periode = $periodeId ? Periode::findOrFail($periodeId) : Periode::aktif()->firstOrFail();

        $nilais = Nilai::with(['perangkatDaerah', 'details.indikator'])
            ->where('periode_id', $periode->id)
            ->where('is_published', true)
            ->orderByDesc('skor_total')
            ->get()
            ->map(function ($nilai, $index) {
                $nilai->peringkat_urut = $index + 1;
                return $nilai;
            });

        return response()->json([
            'success' => true,
            'data' => [
                'periode' => $periode,
                'ranking' => $nilais,
            ],
        ]);
    }

    /**
     * Summary statistics for reporting
     */
    public function summary(Request $request): JsonResponse
    {
        $periodeId = $request->query('periode_id');
        $periode = $periodeId ? Periode::findOrFail($periodeId) : Periode::aktif()->firstOrFail();

        $totalPd = PerangkatDaerah::where('is_active', true)->count();

        $kategoriStats = Nilai::where('periode_id', $periode->id)
            ->where('is_published', true)
            ->selectRaw("
                kategori,
                COUNT(*) as jumlah,
                AVG(skor_total) as rata_rata_skor,
                MIN(skor_total) as skor_terendah,
                MAX(skor_total) as skor_tertinggi
            ")
            ->groupBy('kategori')
            ->get();

        $overallStats = Nilai::where('periode_id', $periode->id)
            ->where('is_published', true)
            ->selectRaw("
                COUNT(*) as total_dinilai,
                AVG(skor_total) as rata_rata_skor,
                MIN(skor_total) as skor_terendah,
                MAX(skor_total) as skor_tertinggi
            ")
            ->first();

        return response()->json([
            'success' => true,
            'data' => [
                'periode' => $periode,
                'total_perangkat_daerah' => $totalPd,
                'overall' => $overallStats,
                'per_kategori' => $kategoriStats,
            ],
        ]);
    }
}
