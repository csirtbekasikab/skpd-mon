<?php

namespace App\Http\Controllers\Api\Peserta;

use App\Http\Controllers\Controller;
use App\Models\Saq;
use App\Models\BuktiDukung;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BuktiDukungController extends Controller
{
    public function index(Saq $saq): JsonResponse
    {
        $buktis = BuktiDukung::where('saq_id', $saq->id)
            ->with('indikator')
            ->orderBy('created_at', 'desc')
            ->get();
        
        // Add URL to each bukti
        $buktis->each(function ($bukti) {
            $bukti->url = $bukti->path ? url('storage/' . $bukti->path) : null;
        });

        return response()->json(['success' => true, 'data' => $buktis]);
    }

    public function store(Request $request, Saq $saq): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf,doc,docx,jpg,jpeg,png,xls,xlsx|max:10240',
            'indikator_id' => 'required|uuid|exists:indikators,id',
            'keterangan' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $path = $file->store("bukti-dukung/{$saq->id}", 'public');

        $bukti = BuktiDukung::create([
            'saq_id' => $saq->id,
            'indikator_id' => $request->indikator_id,
            'nama_file' => $file->getClientOriginalName(),
            'tipe_file' => $file->getMimeType(),
            'ukuran' => $file->getSize(),
            'path' => $path,
            'keterangan' => $request->keterangan,
            'uploaded_by' => $request->user()->id,
        ]);

        // Add URL to response
        $bukti->url = url('storage/' . $bukti->path);

        return response()->json([
            'success' => true,
            'message' => 'Bukti dukung berhasil diunggah.',
            'data' => $bukti,
        ], 201);
    }

    public function destroy(Saq $saq, BuktiDukung $buktiDukung): JsonResponse
    {
        if ($buktiDukung->saq_id !== $saq->id) {
            return response()->json(['success' => false, 'message' => 'Data tidak ditemukan.'], 404);
        }

        Storage::disk('public')->delete($buktiDukung->path);
        $buktiDukung->delete();

        return response()->json(['success' => true, 'message' => 'Bukti dukung berhasil dihapus.']);
    }
}
