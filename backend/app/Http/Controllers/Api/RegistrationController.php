<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PerangkatDaerah;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class RegistrationController extends Controller
{
    /**
     * Get entities filtered by category for registration dropdown
     */
    public function getEntities(Request $request): JsonResponse
    {
        $kategori = $request->query('kategori');
        
        $query = PerangkatDaerah::where('is_active', true);
        
        if ($kategori) {
            $query->where('kategori', $kategori);
        }
        
        $entities = $query->orderBy('nama')->get(['id', 'nama', 'kategori', 'parent_id']);
        
        return response()->json([
            'success' => true,
            'data' => $entities
        ]);
    }

    /**
     * Handle self-registration for participants
     */
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'perangkat_daerah_id' => 'required|uuid|exists:perangkat_daerahs,id',
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Password::defaults()],
            'nip' => 'nullable|string|max:30',
            'jabatan' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => 'peserta',
            'perangkat_daerah_id' => $validated['perangkat_daerah_id'],
            'nip' => $validated['nip'],
            'jabatan' => $validated['jabatan'],
            'phone' => $validated['phone'],
            'is_active' => false, // Require admin approval by default
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Registrasi berhasil. Akun Anda sedang menunggu verifikasi admin.',
            'data' => $user
        ], 201);
    }
}
