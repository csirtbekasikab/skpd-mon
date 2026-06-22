<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\Slider;
use App\Models\Nilai;
use App\Models\Periode;
use App\Models\PerangkatDaerah;
use Illuminate\Http\JsonResponse;

class PublicController extends Controller
{
    public function settings(): JsonResponse
    {
        $settings = Setting::all()->pluck('value', 'key');
        return response()->json(['success' => true, 'data' => $settings]);
    }

    public function sliders(): JsonResponse
    {
        $sliders = Slider::where('is_active', true)->orderBy('urutan')->get();
        return response()->json(['success' => true, 'data' => $sliders]);
    }

    public function ranking(): JsonResponse
    {
        $periode = Periode::aktif()->first();
        if (!$periode) {
            return response()->json(['success' => true, 'data' => ['periode' => null, 'ranking' => []]]);
        }

        $ranking = Nilai::with('perangkatDaerah')
            ->where('periode_id', $periode->id)
            ->where('is_published', true)
            ->orderByDesc('skor_total')
            ->get()
            ->map(function ($nilai, $index) {
                return [
                    'rank' => $index + 1,
                    'perangkat_daerah' => $nilai->perangkatDaerah?->nama,
                    'kategori' => $nilai->perangkatDaerah?->kategori,
                    'total_skor' => $nilai->skor_total,
                    'kategori_hasil' => $nilai->kategori_label,
                ];
            });

        return response()->json(['success' => true, 'data' => ['periode' => $periode, 'ranking' => $ranking]]);
    }

    public function stats(): JsonResponse
    {
        $periode = Periode::aktif()->first();
        $totalPd = PerangkatDaerah::where('is_active', true)->count();
        $totalDinilai = $periode ? Nilai::where('periode_id', $periode->id)->where('is_published', true)->count() : 0;

        return response()->json(['success' => true, 'data' => [
            'total_pd' => $totalPd,
            'total_dinilai' => $totalDinilai,
            'periode' => $periode?->nama,
        ]]);
    }
}
