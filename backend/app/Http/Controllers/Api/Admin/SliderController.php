<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Slider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SliderController extends Controller
{
    public function index(): JsonResponse
    {
        $sliders = Slider::orderBy('urutan')->get();
        return response()->json(['success' => true, 'data' => $sliders]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'deskripsi' => 'nullable|string|max:500',
            'gambar' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'link' => 'nullable|string|max:255',
            'urutan' => 'sometimes|integer|min:0',
        ]);

        $path = $request->file('gambar')->store('sliders', 'public');
        $validated['gambar'] = $path;

        $slider = Slider::create($validated);

        return response()->json(['success' => true, 'message' => 'Slider berhasil ditambahkan.', 'data' => $slider], 201);
    }

    public function update(Request $request, Slider $slider): JsonResponse
    {
        $validated = $request->validate([
            'judul' => 'sometimes|string|max:255',
            'deskripsi' => 'nullable|string|max:500',
            'gambar' => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
            'link' => 'nullable|string|max:255',
            'urutan' => 'sometimes|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($request->hasFile('gambar')) {
            $path = $request->file('gambar')->store('sliders', 'public');
            $validated['gambar'] = $path;
        }

        $slider->update($validated);

        return response()->json(['success' => true, 'message' => 'Slider berhasil diperbarui.', 'data' => $slider]);
    }

    public function destroy(Slider $slider): JsonResponse
    {
        $slider->delete();
        return response()->json(['success' => true, 'message' => 'Slider berhasil dihapus.']);
    }
}
