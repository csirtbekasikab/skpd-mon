<?php

namespace App\Http\Controllers\Api\Penilai;

use App\Http\Controllers\Controller;
use App\Models\Nilai;
use App\Models\NilaiDetail;
use App\Models\Periode;
use App\Models\Saq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PenilaianController extends Controller
{
    /**
     * List PD for scoring
     */
    public function index(Request $request): JsonResponse
    {
        $periodeId = $request->query('periode_id');
        $periode = $periodeId ? Periode::findOrFail($periodeId) : Periode::aktif()->firstOrFail();

        $saqs = Saq::with(['perangkatDaerah', 'nilai'])
            ->where('periode_id', $periode->id)
            ->whereIn('status', ['verified', 'scored'])
            ->orderBy('created_at')
            ->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $saqs]);
    }

    /**
     * Show scoring detail for a PD
     */
    public function show(Saq $saq): JsonResponse
    {
        $saq->load([
            'perangkatDaerah',
            'periode.indikators',
            'answers.indikator',
            'buktiDukungs' => function ($query) {
                $query->orderBy('created_at', 'asc');
            },
            'verifikasis',
            'nilai.details.indikator',
        ]);

        // Add full URL to bukti dukung files
        $saq->buktiDukungs->each(function ($bukti) {
            $bukti->url = $bukti->path ? url('storage/' . $bukti->path) : null;
        });

        return response()->json([
            'success' => true,
            'data' => $saq,
        ]);
    }

    /**
     * Submit scores for a PD
     */
    public function score(Request $request, Saq $saq): JsonResponse
    {
        $validated = $request->validate([
            'scores' => 'required|array',
            'scores.*.indikator_id' => 'required|uuid|exists:indikators,id',
            'scores.*.skor_saq' => 'required|numeric|min:0',
            'scores.*.skor_verifikasi' => 'required|numeric|min:0',
            'scores.*.skor_visitasi' => 'required|numeric|min:0',
            'scores.*.catatan' => 'nullable|string',
            'rekomendasi' => 'nullable|string',
            'catatan_kelemahan' => 'nullable|string',
        ]);

        // Calculate total score
        $totalSkor = 0;
        $totalBobot = 0;

        $nilai = Nilai::updateOrCreate(
            [
                'periode_id' => $saq->periode_id,
                'perangkat_daerah_id' => $saq->perangkat_daerah_id,
            ],
            [
                'saq_id' => $saq->id,
                'dinilai_oleh' => $request->user()->id,
                'rekomendasi' => $validated['rekomendasi'] ?? null,
                'catatan_kelemahan' => $validated['catatan_kelemahan'] ?? null,
            ]
        );

        foreach ($validated['scores'] as $scoreData) {
            $indikator = \App\Models\Indikator::find($scoreData['indikator_id']);
            $skorTotal = ($scoreData['skor_saq'] + $scoreData['skor_verifikasi'] + $scoreData['skor_visitasi']) / 3;

            NilaiDetail::updateOrCreate(
                [
                    'nilai_id' => $nilai->id,
                    'indikator_id' => $scoreData['indikator_id'],
                ],
                [
                    'skor' => $skorTotal,
                    'skor_saq' => $scoreData['skor_saq'],
                    'skor_verifikasi' => $scoreData['skor_verifikasi'],
                    'skor_visitasi' => $scoreData['skor_visitasi'],
                    'catatan' => $scoreData['catatan'] ?? null,
                ]
            );

            $totalSkor += $skorTotal * ($indikator->bobot ?? 1);
            $totalBobot += ($indikator->bobot ?? 1);
        }

        $finalSkor = $totalBobot > 0 ? round($totalSkor / $totalBobot, 2) : 0;
        $kategori = Nilai::determineKategori($finalSkor);

        $nilai->update([
            'skor_total' => $finalSkor,
            'kategori' => $kategori,
        ]);

        $saq->update(['status' => 'scored']);

        return response()->json([
            'success' => true,
            'message' => 'Penilaian berhasil disimpan.',
            'data' => $nilai->load('details.indikator'),
        ]);
    }

    /**
     * Publish scoring results
     */
    public function publish(Request $request, Nilai $nilai): JsonResponse
    {
        $nilai->update([
            'is_published' => true,
            'published_at' => now(),
        ]);

        // Update ranking
        $allNilais = Nilai::where('periode_id', $nilai->periode_id)
            ->where('is_published', true)
            ->orderByDesc('skor_total')
            ->get();

        foreach ($allNilais as $index => $n) {
            $n->update(['peringkat' => $index + 1]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Hasil penilaian berhasil dipublikasikan.',
            'data' => $nilai->fresh(),
        ]);
    }
}
