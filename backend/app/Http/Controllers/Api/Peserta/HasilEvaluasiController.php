<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\Nilai;
use App\Models\Periode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HasilEvaluasiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $periodeAktif = Periode::aktif()->first();

        if (!$periodeAktif || !$user->perangkat_daerah_id) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $nilais = Nilai::with('periode')
            ->where('perangkat_daerah_id', $user->perangkat_daerah_id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['success' => true, 'data' => $nilais]);
    }

    public function show(Nilai $nilai): JsonResponse
    {
        $nilai->load(['periode', 'perangkatDaerah', 'dinilaiOleh']);
        return response()->json(['success' => true, 'data' => $nilai]);
    }
}
