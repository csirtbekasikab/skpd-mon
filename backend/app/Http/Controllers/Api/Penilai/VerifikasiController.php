<?php

namespace App\Http\Controllers\Api\Penilai;

use App\Http\Controllers\Controller;
use App\Models\Klarifikasi;
use App\Models\Saq;
use App\Models\SaqAnswer;
use App\Models\Verifikasi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VerifikasiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Saq::with(['perangkatDaerah', 'periode', 'submittedBy'])
            ->whereIn('status', ['submitted', 'verified']);

        if ($periodeId = $request->query('periode_id')) {
            $query->where('periode_id', $periodeId);
        }
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $data = $query->orderBy('submitted_at')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function show(Saq $saq): JsonResponse
    {
        $saq->load([
            'perangkatDaerah',
            'periode',
            'answers.indikator',
            'buktiDukungs.indikator',
            'verifikasis.penilai',
            'klarifikasis',
        ]);

        // Add URL to bukti dukung files
        $saq->buktiDukungs->each(function ($bukti) {
            $bukti->url = $bukti->path ? url('storage/' . $bukti->path) : null;
        });

        return response()->json([
            'success' => true,
            'data' => $saq,
        ]);
    }

    /**
     * Submit verification with per-answer catatan
     */
    public function verify(Request $request, Saq $saq): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:valid,invalid',
            'catatan' => 'nullable|string',
            'answer_notes' => 'nullable|array',
            'answer_notes.*.answer_id' => 'required|uuid',
            'answer_notes.*.status' => 'required|in:valid,invalid',
            'answer_notes.*.catatan' => 'nullable|string',
        ]);

        // Save per-answer verification notes
        if (!empty($validated['answer_notes'])) {
            foreach ($validated['answer_notes'] as $note) {
                $answer = SaqAnswer::find($note['answer_id']);
                if ($answer && $answer->saq_id === $saq->id) {
                    $answer->update([
                        'verifikasi_status' => $note['status'],
                        'verifikasi_catatan' => $note['catatan'] ?? null,
                        'verified_by' => $request->user()->id,
                        'verified_at' => now(),
                    ]);
                }
            }
        }

        $verifikasi = Verifikasi::updateOrCreate(
            ['saq_id' => $saq->id, 'penilai_id' => $request->user()->id],
            [
                'status' => $validated['status'],
                'catatan' => $validated['catatan'] ?? null,
                'verified_at' => now(),
            ]
        );

        if ($validated['status'] === 'valid') {
            $saq->update(['status' => 'verified', 'verified_at' => now()]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Verifikasi berhasil disimpan.',
            'data' => $verifikasi,
        ]);
    }

    public function sendKlarifikasi(Request $request, Saq $saq): JsonResponse
    {
        $validated = $request->validate([
            'indikator_id' => 'nullable|uuid|exists:indikators,id',
            'pertanyaan' => 'required|string',
        ]);

        $peserta = $saq->perangkatDaerah->users()->where('role', 'peserta')->first();
        if (!$peserta) {
            return response()->json(['success' => false, 'message' => 'Tidak ditemukan user peserta.'], 404);
        }

        $klarifikasi = Klarifikasi::create([
            'saq_id' => $saq->id,
            'indikator_id' => $validated['indikator_id'] ?? null,
            'pengirim_id' => $request->user()->id,
            'penerima_id' => $peserta->id,
            'pertanyaan' => $validated['pertanyaan'],
        ]);

        return response()->json(['success' => true, 'message' => 'Klarifikasi berhasil dikirim.', 'data' => $klarifikasi->load(['pengirim', 'penerima', 'indikator'])], 201);
    }
}
