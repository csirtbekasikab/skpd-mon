<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Indikator;
use App\Models\Periode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IndikatorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Indikator::with('periode');

        if ($periodeId = $request->query('periode_id')) {
            $query->where('periode_id', $periodeId);
        }
        if ($kategori = $request->query('kategori')) {
            $query->where('kategori', $kategori);
        }
        if ($kategoriBadan = $request->query('kategori_badan')) {
            $query->where('kategori_badan', $kategoriBadan);
        }
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhere('kode', 'like', "%{$search}%")
                  ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        $data = $query->orderBy('urutan')->orderBy('kode')->paginate($request->query('per_page', 50));

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'periode_id' => 'required|uuid|exists:periodes,id',
            'kode' => 'required|string|max:20',
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'standar_bukti' => 'nullable|string',
            'kategori' => 'nullable|string|max:255',
            'kategori_badan' => 'nullable|string|max:50',
            'bobot' => 'sometimes|numeric|min:0|max:100',
            'skor_maksimal' => 'sometimes|integer|min:1|max:100',
            'urutan' => 'sometimes|integer|min:0',
        ]);

        $indikator = Indikator::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Indikator berhasil ditambahkan.',
            'data' => $indikator,
        ], 201);
    }

    public function show(Indikator $indikator): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $indikator->load('periode'),
        ]);
    }

    public function update(Request $request, Indikator $indikator): JsonResponse
    {
        $validated = $request->validate([
            'kode' => 'sometimes|string|max:20',
            'nama' => 'sometimes|string|max:255',
            'deskripsi' => 'nullable|string',
            'standar_bukti' => 'nullable|string',
            'kategori' => 'nullable|string|max:255',
            'kategori_badan' => 'nullable|string|max:50',
            'bobot' => 'sometimes|numeric|min:0|max:100',
            'skor_maksimal' => 'sometimes|integer|min:1|max:100',
            'urutan' => 'sometimes|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $indikator->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Indikator berhasil diperbarui.',
            'data' => $indikator,
        ]);
    }

    public function destroy(Indikator $indikator): JsonResponse
    {
        $indikator->delete();
        return response()->json(['success' => true, 'message' => 'Indikator berhasil dihapus.']);
    }

    /**
     * Duplicate indikators from another periode
     */
    public function duplicate(Request $request): JsonResponse
    {
        $request->validate([
            'from_periode_id' => 'required|uuid|exists:periodes,id',
            'to_periode_id' => 'required|uuid|exists:periodes,id|different:from_periode_id',
        ]);

        $sourceIndikators = Indikator::where('periode_id', $request->from_periode_id)->get();
        $count = 0;

        foreach ($sourceIndikators as $source) {
            Indikator::create([
                'periode_id' => $request->to_periode_id,
                'kode' => $source->kode,
                'nama' => $source->nama,
                'deskripsi' => $source->deskripsi,
                'standar_bukti' => $source->standar_bukti,
                'kategori' => $source->kategori,
                'bobot' => $source->bobot,
                'skor_maksimal' => $source->skor_maksimal,
                'urutan' => $source->urutan,
            ]);
            $count++;
        }

        return response()->json([
            'success' => true,
            'message' => "{$count} indikator berhasil diduplikasi.",
        ]);
    }
}
