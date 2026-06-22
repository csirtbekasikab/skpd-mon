<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\Slider;
use App\Models\Nilai;
use App\Models\Periode;
use App\Models\PerangkatDaerah;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function index()
    {
        // Settings
        $settings = Setting::all()->pluck('value', 'key')->toArray();

        // Sliders
        $sliders = Slider::where('is_active', true)->orderBy('urutan')->get();

        // Periode & Stats
        $periode = Periode::aktif()->first();
        $totalPd = PerangkatDaerah::where('is_active', true)->count();
        $totalDinilai = $periode ? Nilai::where('periode_id', $periode->id)->where('is_published', true)->count() : 0;

        // Ranking
        $ranking = [];
        $mapScores = [];

        if ($periode) {
            $nilaiList = Nilai::with('perangkatDaerah')
                ->where('periode_id', $periode->id)
                ->where('is_published', true)
                ->orderByDesc('skor_total')
                ->get();

            $rank = 1;
            foreach ($nilaiList as $nilai) {
                $pdName = $nilai->perangkatDaerah?->nama ?? '';
                $kategori = $nilai->perangkatDaerah?->kategori ?? '';
                $skor = $nilai->skor_total;

                $ranking[] = [
                    'rank' => $rank++,
                    'perangkat_daerah' => $pdName,
                    'kategori' => $kategori,
                    'total_skor' => $skor,
                    'kategori_hasil' => $nilai->kategori_label,
                ];

                // Check if this is a Kecamatan to populate the map data
                // Assuming naming convention starts with "Kecamatan " or category is 'kecamatan'
                if (strtolower($kategori) === 'kecamatan' || stripos($pdName, 'kecamatan') !== false) {
                    // Extract just the name of the kecamatan if prefixed
                    $kecName = trim(str_ireplace('kecamatan', '', $pdName));
                    $mapScores[] = [
                        'kecamatan' => $kecName,
                        'nilai' => $skor
                    ];
                }
            }
        }

        return view('welcome', compact('settings', 'sliders', 'periode', 'totalPd', 'totalDinilai', 'ranking', 'mapScores'));
    }
}
