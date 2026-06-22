<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\RencanaPerbaikan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RencanaPerbaikanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $rencanas = RencanaPerbaikan::where('perangkat_daerah_id', $user->perangkat_daerah_id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['success' => true, 'data' => $rencanas]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'indikator_id' => 'required|uuid|exists:indikators,id',
            'deskripsi' => 'required|string|max:1000',
            'target_waktu' => 'nullable|date',
        ]);

        $validated['perangkat_daerah_id'] = $request->user()->perangkat_daerah_id;
        $validated['status'] = 'draft';

        $rencana = RencanaPerbaikan::create($validated);

        return response()->json(['success' => true, 'message' => 'Rencana perbaikan berhasil dibuat.', 'data' => $rencana], 201);
    }

    public function update(Request $request, RencanaPerbaikan $rencanaPerbaikan): JsonResponse
    {
        $validated = $request->validate([
            'deskripsi' => 'sometimes|string|max:1000',
            'target_waktu' => 'nullable|date',
            'status' => 'sometimes|in:draft,in_progress,done',
        ]);

        $rencanaPerbaikan->update($validated);

        return response()->json(['success' => true, 'message' => 'Rencana perbaikan diperbarui.', 'data' => $rencanaPerbaikan]);
    }
}
