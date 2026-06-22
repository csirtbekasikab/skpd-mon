<?php

namespace App\Http\Controllers\Api\Penilai;

use App\Http\Controllers\Controller;
use App\Models\Visitasi;
use App\Models\VisitasiItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VisitasiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Visitasi::with(['perangkatDaerah', 'periode', 'penilais']);

        if ($periodeId = $request->query('periode_id')) {
            $query->where('periode_id', $periodeId);
        }
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        // For penilai, show only assigned visitasi
        $user = $request->user();
        if ($user->isPenilai()) {
            $query->whereHas('penilais', fn($q) => $q->where('penilai_id', $user->id));
        }

        $data = $query->orderBy('tanggal_visitasi')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function show(Visitasi $visitasi): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $visitasi->load([
                'perangkatDaerah',
                'periode',
                'penilais',
                'items.indikator',
                'saq.answers',
            ]),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'periode_id' => 'required|uuid|exists:periodes,id',
            'perangkat_daerah_id' => 'required|uuid|exists:perangkat_daerahs,id',
            'saq_id' => 'nullable|uuid|exists:saqs,id',
            'tanggal_visitasi' => 'required|date',
            'jam_mulai' => 'nullable|date_format:H:i',
            'jam_selesai' => 'nullable|date_format:H:i|after:jam_mulai',
            'penilai_ids' => 'sometimes|array',
            'penilai_ids.*' => 'uuid|exists:users,id',
        ]);

        $visitasi = Visitasi::create(collect($validated)->except('penilai_ids')->toArray());

        if (!empty($validated['penilai_ids'])) {
            foreach ($validated['penilai_ids'] as $index => $penilaiId) {
                $visitasi->penilais()->attach($penilaiId, [
                    'id' => \Str::uuid(),
                    'peran' => $index === 0 ? 'ketua' : 'anggota',
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Visitasi berhasil dijadwalkan.',
            'data' => $visitasi->load('penilais'),
        ], 201);
    }

    public function update(Request $request, Visitasi $visitasi): JsonResponse
    {
        $validated = $request->validate([
            'tanggal_visitasi' => 'sometimes|date',
            'jam_mulai' => 'nullable|date_format:H:i',
            'jam_selesai' => 'nullable|date_format:H:i',
            'status' => 'sometimes|in:dijadwalkan,berlangsung,selesai,dibatalkan',
            'catatan_umum' => 'nullable|string',
            'kesimpulan' => 'nullable|string',
        ]);

        $visitasi->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Visitasi berhasil diperbarui.',
            'data' => $visitasi,
        ]);
    }

    /**
     * Save visitasi checklist items
     */
    public function saveItems(Request $request, Visitasi $visitasi): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.indikator_id' => 'required|uuid|exists:indikators,id',
            'items.*.tersedia' => 'required|boolean',
            'items.*.kondisi' => 'nullable|string',
            'items.*.catatan' => 'nullable|string',
        ]);

        foreach ($validated['items'] as $item) {
            VisitasiItem::updateOrCreate(
                [
                    'visitasi_id' => $visitasi->id,
                    'indikator_id' => $item['indikator_id'],
                ],
                [
                    'tersedia' => $item['tersedia'],
                    'kondisi' => $item['kondisi'] ?? null,
                    'catatan' => $item['catatan'] ?? null,
                ]
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Checklist visitasi berhasil disimpan.',
            'data' => $visitasi->load('items.indikator'),
        ]);
    }
}
