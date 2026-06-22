<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\BuktiDukung;
use App\Models\Periode;
use App\Models\Saq;
use App\Models\SaqAnswer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SaqController extends Controller
{
    /**
     * Get or create SAQ for current user's PD in active period
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $pdId = $user->perangkat_daerah_id;

        if (!$pdId) {
            return response()->json([
                'success' => false,
                'message' => 'Anda belum terhubung dengan Perangkat Daerah.',
            ], 422);
        }

        $periodeId = $request->query('periode_id');
        $periode = $periodeId ? Periode::findOrFail($periodeId) : Periode::aktif()->first();

        if (!$periode) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada periode aktif saat ini.',
            ], 404);
        }

        $saq = Saq::firstOrCreate(
            ['periode_id' => $periode->id, 'perangkat_daerah_id' => $pdId],
            ['submitted_by' => $user->id]
        );

        // Load indicators specific to the entity's category
        $kategoriBody = $saq->perangkatDaerah->kategori ?? 'perangkat_daerah';
        
        $indikators = $periode->indikators()
            ->where(function($q) use ($kategoriBody) {
                $q->where('kategori_badan', $kategoriBody)
                  ->orWhereNull('kategori_badan');
            })
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'saq' => $saq->load([
                    'answers.indikator',
                    'buktiDukungs.indikator',
                    'perangkatDaerah',
                ]),
                'indikators' => $indikators,
                'periode' => $periode
            ]
        ]);
    }

    /**
     * Save/update SAQ answers
     */
    public function saveAnswers(Request $request, Saq $saq): JsonResponse
    {
        // Check if SAQ is editable
        if (!in_array($saq->status, ['draft', 'revision'])) {
            return response()->json([
                'success' => false,
                'message' => 'SAQ tidak dapat diedit. Status saat ini: ' . $saq->status,
            ], 422);
        }

        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.indikator_id' => 'required|uuid|exists:indikators,id',
            'answers.*.jawaban' => 'nullable|string',
            'answers.*.keterangan' => 'nullable|string',
        ]);

        foreach ($validated['answers'] as $answerData) {
            SaqAnswer::updateOrCreate(
                [
                    'saq_id' => $saq->id,
                    'indikator_id' => $answerData['indikator_id'],
                ],
                [
                    'jawaban' => $answerData['jawaban'] ?? null,
                    'keterangan' => $answerData['keterangan'] ?? null,
                ]
            );
        }

        $saq->updateProgress();

        return response()->json([
            'success' => true,
            'message' => 'Jawaban berhasil disimpan.',
            'data' => $saq->fresh()->load('answers'),
        ]);
    }

    /**
     * Submit SAQ for verification
     */
    public function submit(Request $request, Saq $saq): JsonResponse
    {
        if ($saq->status !== 'draft' && $saq->status !== 'revision') {
            return response()->json([
                'success' => false,
                'message' => 'SAQ sudah disubmit sebelumnya.',
            ], 422);
        }

        $saq->update([
            'status' => 'submitted',
            'submitted_at' => now(),
            'submitted_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'SAQ berhasil disubmit untuk verifikasi.',
            'data' => $saq,
        ]);
    }
}

class BuktiDukungController extends Controller
{
    public function index(Request $request, Saq $saq): JsonResponse
    {
        $bukti = $saq->buktiDukungs()->with('indikator')->get();

        return response()->json(['success' => true, 'data' => $bukti]);
    }

    public function store(Request $request, Saq $saq): JsonResponse
    {
        // Check if SAQ is editable
        if (!in_array($saq->status, ['draft', 'revision'])) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat mengunggah bukti dukung. SAQ tidak dapat diedit. Status saat ini: ' . $saq->status,
            ], 422);
        }

        $validated = $request->validate([
            'indikator_id' => 'required|uuid|exists:indikators,id',
            'saq_answer_id' => 'nullable|uuid|exists:saq_answers,id',
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx|max:10240',
            'keterangan' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $path = $file->store("bukti-dukung/{$saq->id}", 'public');

        $bukti = BuktiDukung::create([
            'saq_id' => $saq->id,
            'indikator_id' => $validated['indikator_id'],
            'saq_answer_id' => $validated['saq_answer_id'] ?? null,
            'nama_file' => $file->getClientOriginalName(),
            'path' => $path,
            'tipe_file' => $file->getClientMimeType(),
            'ukuran' => $file->getSize(),
            'keterangan' => $validated['keterangan'] ?? null,
            'uploaded_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Bukti dukung berhasil diunggah.',
            'data' => $bukti,
        ], 201);
    }

    public function destroy(Saq $saq, BuktiDukung $buktiDukung): JsonResponse
    {
        // Check if SAQ is editable
        if (!in_array($saq->status, ['draft', 'revision'])) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat menghapus bukti dukung. SAQ tidak dapat diedit. Status saat ini: ' . $saq->status,
            ], 422);
        }

        if ($buktiDukung->path && \Storage::disk('public')->exists($buktiDukung->path)) {
            \Storage::disk('public')->delete($buktiDukung->path);
        }

        $buktiDukung->delete();

        return response()->json(['success' => true, 'message' => 'Bukti dukung berhasil dihapus.']);
    }
}
