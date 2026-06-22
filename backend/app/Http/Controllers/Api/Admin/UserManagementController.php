<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::with('perangkatDaerah');

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }
        if ($request->query('is_active') !== null) {
            $query->where('is_active', $request->boolean('is_active'));
        }
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        $data = $query->orderBy('name')->paginate($request->query('per_page', 15));

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,penilai,peserta',
            'nip' => 'nullable|string|max:30',
            'jabatan' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'perangkat_daerah_id' => 'nullable|uuid|exists:perangkat_daerahs,id',
        ]);

        $user = User::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil dibuat.',
            'data' => $user->load('perangkatDaerah'),
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $user->load('perangkatDaerah'),
        ]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => "sometimes|email|unique:users,email,{$user->id}",
            'password' => 'sometimes|string|min:8',
            'role' => 'sometimes|in:admin,penilai,peserta',
            'nip' => 'nullable|string|max:30',
            'jabatan' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'perangkat_daerah_id' => 'nullable|uuid|exists:perangkat_daerahs,id',
            'is_active' => 'sometimes|boolean',
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil diperbarui.',
            'data' => $user->fresh()->load('perangkatDaerah'),
        ]);
    }

    public function destroy(User $user): JsonResponse
    {
        $user->delete();
        return response()->json(['success' => true, 'message' => 'User berhasil dihapus.']);
    }

    public function toggleActive(User $user): JsonResponse
    {
        $user->update(['is_active' => !$user->is_active]);

        return response()->json([
            'success' => true,
            'message' => $user->is_active ? 'User diaktifkan.' : 'User dinonaktifkan.',
            'data' => $user,
        ]);
    }

    public function resetPassword(Request $request, User $user): JsonResponse
    {
        $request->validate(['password' => 'required|string|min:8']);
        $user->update(['password' => $request->password]);

        return response()->json(['success' => true, 'message' => 'Password berhasil direset.']);
    }
}
