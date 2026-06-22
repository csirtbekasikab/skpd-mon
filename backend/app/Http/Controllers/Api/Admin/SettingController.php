<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = Setting::all()->pluck('value', 'key');
        return response()->json(['success' => true, 'data' => $settings]);
    }

    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'app_name' => 'sometimes|string|max:255',
            'app_description' => 'sometimes|string|max:500',
            'footer_text' => 'sometimes|string|max:500',
            'logo' => 'sometimes|image|mimes:jpg,jpeg,png,svg|max:2048',
            'favicon' => 'sometimes|image|mimes:ico,png,svg|max:1024',
        ]);

        // Text settings
        foreach (['app_name', 'app_description', 'footer_text'] as $key) {
            if ($request->has($key)) {
                Setting::set($key, $request->input($key));
            }
        }

        // File settings
        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('settings', 'public');
            Setting::set('logo', $path, 'image');
        }

        if ($request->hasFile('favicon')) {
            $path = $request->file('favicon')->store('settings', 'public');
            Setting::set('favicon', $path, 'image');
        }

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan berhasil disimpan.',
            'data' => Setting::all()->pluck('value', 'key'),
        ]);
    }
}
