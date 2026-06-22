<?php

namespace Database\Seeders;

use App\Models\Indikator;
use App\Models\PerangkatDaerah;
use App\Models\Periode;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class KategoriIndikatorSeeder extends Seeder
{
    public function run(): void
    {
        $periode = Periode::aktif()->first();
        if (!$periode) {
            echo "No active period found. Skipping.\n";
            return;
        }

        // ── 1. Import Indicators from JSON ───────────────────
        $jsonPath = base_path('indicators_data.json');
        if (file_exists($jsonPath)) {
            $data = json_decode(file_get_contents($jsonPath), true);
            foreach ($data as $kategoriBadan => $categories) {
                $urutan = 1;
                foreach ($categories as $cat) {
                    $catName = $cat['tag'];
                    foreach ($cat['items'] as $index => $item) {
                        Indikator::updateOrCreate(
                            [
                                'periode_id' => $periode->id,
                                'kode' => strtoupper(substr($kategoriBadan, 0, 3)) . '-' . str_pad($urutan, 3, '0', STR_PAD_LEFT),
                                'kategori_badan' => $kategoriBadan,
                            ],
                            [
                                'nama' => $item['nama'],
                                'deskripsi' => $item['pertanyaan'],
                                'standar_bukti' => 'Bukti dukung sesuai indikator',
                                'kategori' => $catName,
                                'bobot' => 10,
                                'skor_maksimal' => 100,
                                'urutan' => $urutan,
                                'is_active' => true,
                            ]
                        );
                        $urutan++;
                    }
                }
            }
            echo "✅ Indicators imported from JSON.\n";
        }

        // ── 2. Create Sample Entities for each category ──────
        
        // SEKRETARIAT DAERAH (Bagian)
        $sekretariat = PerangkatDaerah::where('kode', 'SETDA')->first();
        if ($sekretariat) {
            $sekretariat->update(['kategori' => 'sekretariat_daerah']);
            $bagianList = ['Bagian Hukum', 'Bagian Organisasi', 'Bagian Kerjasama', 'Bagian Umum', 'Bagian Protokol'];
            foreach ($bagianList as $name) {
                PerangkatDaerah::updateOrCreate(
                    ['kode' => strtoupper(Str::slug($name))],
                    [
                        'nama' => $name,
                        'kategori' => 'sekretariat_daerah',
                        'parent_id' => $sekretariat->id,
                        'is_active' => true
                    ]
                );
            }
        }

        // KECAMATAN
        $kecamatans = ['Cikarang Pusat', 'Cikarang Utara', 'Tambun Selatan', 'Cibitung', 'Babelan'];
        foreach ($kecamatans as $name) {
            PerangkatDaerah::updateOrCreate(
                ['kode' => 'KEC-' . strtoupper(Str::slug($name))],
                [
                    'nama' => 'Kecamatan ' . $name,
                    'kategori' => 'kecamatan',
                    'is_active' => true
                ]
            );
        }

        // KELURAHAN (Sample for one Kecamatan)
        $parentKec = PerangkatDaerah::where('kategori', 'kecamatan')->first();
        if ($parentKec) {
            $kelurahans = ['Kelurahan Sertajaya', 'Kelurahan Sukamahi'];
            foreach ($kelurahans as $name) {
                PerangkatDaerah::updateOrCreate(
                    ['kode' => 'KEL-' . strtoupper(Str::slug($name))],
                    [
                        'nama' => $name,
                        'kategori' => 'kelurahan',
                        'parent_id' => $parentKec->id,
                        'is_active' => true
                    ]
                );
            }
        }

        echo "✅ Sample entities created for each category.\n";
    }
}
