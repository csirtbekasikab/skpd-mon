<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Jadwal;
use App\Models\SkDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JadwalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Auto-update jadwal status based on dates
        $this->autoUpdateJadwalStatus();

        $query = Jadwal::with('periode');

        if ($periodeId = $request->query('periode_id')) {
            $query->where('periode_id', $periodeId);
        }
        if ($fase = $request->query('fase')) {
            $query->where('fase', $fase);
        }

        $data = $query->orderBy('tanggal_mulai')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    /**
     * Auto-update jadwal status based on current date
     */
    private function autoUpdateJadwalStatus(): void
    {
        $now = now();

        // Update to 'berlangsung' if current date is within jadwal range
        Jadwal::where('status', 'belum_mulai')
            ->where('tanggal_mulai', '<=', $now)
            ->where('tanggal_selesai', '>=', $now)
            ->update(['status' => 'berlangsung']);

        // Update to 'selesai' if current date is past the end date
        Jadwal::whereIn('status', ['belum_mulai', 'berlangsung'])
            ->where('tanggal_selesai', '<', $now)
            ->update(['status' => 'selesai']);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'periode_id' => 'required|uuid|exists:periodes,id',
            'nama_kegiatan' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'fase' => 'required|in:persiapan,pengisian_saq,saq,verifikasi,visitasi,penilaian,tindak_lanjut,pelaporan',
            'tanggal_mulai' => 'required|date',
            'tanggal_selesai' => 'required|date|after_or_equal:tanggal_mulai',
            'status' => 'sometimes|in:belum_mulai,berlangsung,selesai',
            'penanggung_jawab' => 'nullable|string|max:255',
        ]);

        $jadwal = Jadwal::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal berhasil dibuat.',
            'data' => $jadwal,
        ], 201);
    }

    public function update(Request $request, Jadwal $jadwal): JsonResponse
    {
        $validated = $request->validate([
            'periode_id' => 'sometimes|uuid|exists:periodes,id',
            'nama_kegiatan' => 'sometimes|string|max:255',
            'deskripsi' => 'nullable|string',
            'fase' => 'sometimes|in:persiapan,pengisian_saq,saq,verifikasi,visitasi,penilaian,tindak_lanjut,pelaporan',
            'tanggal_mulai' => 'sometimes|date',
            'tanggal_selesai' => 'sometimes|date|after_or_equal:tanggal_mulai',
            'status' => 'sometimes|in:belum_mulai,berlangsung,selesai',
            'penanggung_jawab' => 'nullable|string|max:255',
        ]);

        $jadwal->update($validated);

        return response()->json(['success' => true, 'message' => 'Jadwal berhasil diperbarui.', 'data' => $jadwal]);
    }

    public function destroy(Jadwal $jadwal): JsonResponse
    {
        $jadwal->delete();
        return response()->json(['success' => true, 'message' => 'Jadwal berhasil dihapus.']);
    }
}

class SkDocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = SkDocument::with(['periode', 'uploader']);

        if ($periodeId = $request->query('periode_id')) {
            $query->where('periode_id', $periodeId);
        }

        $data = $query->orderByDesc('tanggal_terbit')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'periode_id' => 'nullable|uuid|exists:periodes,id',
            'nomor_sk' => 'nullable|string|max:255',
            'judul' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'file' => 'required|file|mimes:pdf,doc,docx|max:10240',
            'tipe_dokumen' => 'sometimes|in:sk,pedoman,surat_edaran',
            'tanggal_terbit' => 'nullable|date',
        ]);

        if ($request->hasFile('file')) {
            $validated['file_path'] = $request->file('file')->store('sk-documents', 'public');
        }
        $validated['uploaded_by'] = $request->user()->id;
        unset($validated['file']);

        $doc = SkDocument::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Dokumen berhasil diunggah.',
            'data' => $doc->load('uploader'),
        ], 201);
    }

    public function destroy(SkDocument $skDocument): JsonResponse
    {
        if ($skDocument->file_path && \Storage::disk('public')->exists($skDocument->file_path)) {
            \Storage::disk('public')->delete($skDocument->file_path);
        }
        $skDocument->delete();

        return response()->json(['success' => true, 'message' => 'Dokumen berhasil dihapus.']);
    }
}
