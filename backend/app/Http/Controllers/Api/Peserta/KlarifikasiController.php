<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\Klarifikasi;
use App\Models\Nilai;
use App\Models\RencanaPerbaikan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KlarifikasiController extends Controller
{
    /**
     * List klarifikasi for current user
     */
    public function index(Request $request): JsonResponse
    {
        $klarifikasis = Klarifikasi::with(['saq.perangkatDaerah', 'indikator', 'pengirim'])
            ->where('penerima_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $klarifikasis]);
    }

    /**
     * Answer klarifikasi
     */
    public function answer(Request $request, Klarifikasi $klarifikasi): JsonResponse
    {
        $validated = $request->validate([
            'jawaban' => 'required|string',
        ]);

        $klarifikasi->update([
            'jawaban' => $validated['jawaban'],
            'status' => 'answered',
            'answered_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Jawaban klarifikasi berhasil dikirim.',
            'data' => $klarifikasi,
        ]);
    }
}

class HasilEvaluasiController extends Controller
{
    /**
     * Get evaluation results for current user's PD
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $pdId = $user->perangkat_daerah_id;

        $nilais = Nilai::with(['periode', 'details.indikator', 'rencanaPerbaikans'])
            ->where('perangkat_daerah_id', $pdId)
            ->where('is_published', true)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['success' => true, 'data' => $nilais]);
    }

    /**
     * Show detail for specific period result
     */
    public function show(Nilai $nilai): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $nilai->load(['periode', 'details.indikator', 'perangkatDaerah', 'rencanaPerbaikans']),
        ]);
    }
}

class RencanaPerbaikanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $pdId = $user->perangkat_daerah_id;

        $rencana = RencanaPerbaikan::with(['nilai.periode', 'indikator'])
            ->where('perangkat_daerah_id', $pdId)
            ->orderByDesc('created_at')
            ->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $rencana]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'nilai_id' => 'required|uuid|exists:nilais,id',
            'indikator_id' => 'nullable|uuid|exists:indikators,id',
            'rencana_aksi' => 'required|string',
            'target' => 'nullable|string',
            'deadline' => 'nullable|date',
        ]);

        $validated['perangkat_daerah_id'] = $user->perangkat_daerah_id;

        $rencana = RencanaPerbaikan::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Rencana perbaikan berhasil disimpan.',
            'data' => $rencana,
        ], 201);
    }

    public function update(Request $request, RencanaPerbaikan $rencanaPerbaikan): JsonResponse
    {
        $validated = $request->validate([
            'rencana_aksi' => 'sometimes|string',
            'target' => 'nullable|string',
            'deadline' => 'nullable|date',
            'progress' => 'nullable|string',
            'status' => 'sometimes|in:draft,submitted,reviewed',
        ]);

        $rencanaPerbaikan->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Rencana perbaikan berhasil diperbarui.',
            'data' => $rencanaPerbaikan,
        ]);
    }
}
