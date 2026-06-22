<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Periode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PeriodeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Auto-update status based on dates
        $this->autoUpdatePeriodeStatus();

        $query = Periode::withCount(['saqs', 'indikators']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $data = $query->orderByDesc('tahun')->orderByDesc('created_at')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    /**
     * Auto-update periode status based on current date
     */
    private function autoUpdatePeriodeStatus(): void
    {
        $now = now();

        // Update to 'aktif' if current date is within periode range and status is 'draft'
        Periode::where('status', 'draft')
            ->where('tanggal_mulai_saq', '<=', $now)
            ->where('tanggal_selesai_penilaian', '>=', $now)
            ->update(['status' => 'aktif']);

        // Update to 'selesai' if current date is past the end date and status is 'aktif'
        Periode::where('status', 'aktif')
            ->where('tanggal_selesai_penilaian', '<', $now)
            ->update(['status' => 'selesai']);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tahun' => 'required|integer|min:2020|max:2099',
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'status' => 'sometimes|in:draft,aktif,selesai',
            'tanggal_mulai_saq' => 'nullable|date',
            'tanggal_selesai_saq' => 'nullable|date|after_or_equal:tanggal_mulai_saq',
            'tanggal_mulai_verifikasi' => 'nullable|date',
            'tanggal_selesai_verifikasi' => 'nullable|date|after_or_equal:tanggal_mulai_verifikasi',
            'tanggal_mulai_visitasi' => 'nullable|date',
            'tanggal_selesai_visitasi' => 'nullable|date|after_or_equal:tanggal_mulai_visitasi',
            'tanggal_mulai_penilaian' => 'nullable|date',
            'tanggal_selesai_penilaian' => 'nullable|date|after_or_equal:tanggal_mulai_penilaian',
        ]);

        $periode = Periode::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Periode berhasil dibuat.',
            'data' => $periode,
        ], 201);
    }

    public function show(Periode $periode): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $periode->load(['indikators', 'jadwals', 'skDocuments']),
        ]);
    }

    public function update(Request $request, Periode $periode): JsonResponse
    {
        $validated = $request->validate([
            'tahun' => 'sometimes|integer|min:2020|max:2099',
            'nama' => 'sometimes|string|max:255',
            'deskripsi' => 'nullable|string',
            'status' => 'sometimes|in:draft,aktif,selesai',
            'tanggal_mulai_saq' => 'nullable|date',
            'tanggal_selesai_saq' => 'nullable|date|after_or_equal:tanggal_mulai_saq',
            'tanggal_mulai_verifikasi' => 'nullable|date',
            'tanggal_selesai_verifikasi' => 'nullable|date|after_or_equal:tanggal_mulai_verifikasi',
            'tanggal_mulai_visitasi' => 'nullable|date',
            'tanggal_selesai_visitasi' => 'nullable|date|after_or_equal:tanggal_mulai_visitasi',
            'tanggal_mulai_penilaian' => 'nullable|date',
            'tanggal_selesai_penilaian' => 'nullable|date|after_or_equal:tanggal_mulai_penilaian',
        ]);

        $periode->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Periode berhasil diperbarui.',
            'data' => $periode,
        ]);
    }

    public function destroy(Periode $periode): JsonResponse
    {
        $periode->delete();
        return response()->json(['success' => true, 'message' => 'Periode berhasil dihapus.']);
    }
}
