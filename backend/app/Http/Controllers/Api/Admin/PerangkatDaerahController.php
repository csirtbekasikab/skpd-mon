<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PerangkatDaerah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PerangkatDaerahController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PerangkatDaerah::with('parent');

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhere('kode', 'like', "%{$search}%")
                  ->orWhere('singkatan', 'like', "%{$search}%");
            });
        }

        if ($kategori = $request->query('kategori')) {
            $query->where('kategori', $kategori);
        }

        if ($request->query('is_active') !== null) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $perPage = $request->query('per_page', 15);
        $data = $query->orderBy('nama')->paginate($perPage);

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kode' => 'required|string|max:20|unique:perangkat_daerahs,kode',
            'nama' => 'required|string|max:255',
            'singkatan' => 'nullable|string|max:50',
            'kategori' => 'sometimes|string|in:sekretariat_daerah,perangkat_daerah,kecamatan,kelurahan',
            'parent_id' => 'nullable|uuid|exists:perangkat_daerahs,id',
            'alamat' => 'nullable|string',
            'telepon' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'website' => 'nullable|url',
            'nama_kepala' => 'nullable|string|max:255',
            'nip_kepala' => 'nullable|string|max:30',
            'nama_ppid' => 'nullable|string|max:255',
            'nip_ppid' => 'nullable|string|max:30',
        ]);

        $pd = PerangkatDaerah::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Perangkat Daerah berhasil ditambahkan.',
            'data' => $pd,
        ], 201);
    }

    public function show(PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $perangkatDaerah->load(['users', 'saqs.periode']),
        ]);
    }

    public function update(Request $request, PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        $validated = $request->validate([
            'kode' => "sometimes|string|max:20|unique:perangkat_daerahs,kode,{$perangkatDaerah->id}",
            'nama' => 'sometimes|string|max:255',
            'singkatan' => 'nullable|string|max:50',
            'kategori' => 'sometimes|string|in:sekretariat_daerah,perangkat_daerah,kecamatan,kelurahan',
            'parent_id' => 'nullable|uuid|exists:perangkat_daerahs,id',
            'alamat' => 'nullable|string',
            'telepon' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'website' => 'nullable|url',
            'nama_kepala' => 'nullable|string|max:255',
            'nip_kepala' => 'nullable|string|max:30',
            'nama_ppid' => 'nullable|string|max:255',
            'nip_ppid' => 'nullable|string|max:30',
            'is_active' => 'sometimes|boolean',
        ]);

        $perangkatDaerah->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Perangkat Daerah berhasil diperbarui.',
            'data' => $perangkatDaerah,
        ]);
    }

    public function destroy(PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        $perangkatDaerah->delete();

        return response()->json([
            'success' => true,
            'message' => 'Perangkat Daerah berhasil dihapus.',
        ]);
    }
}
