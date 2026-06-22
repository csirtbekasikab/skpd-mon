<?php

namespace Database\Seeders;

use App\Models\Indikator;
use App\Models\PerangkatDaerah;
use App\Models\Periode;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Create Admin User ────────────────────────────
        $admin = User::create([
            'name' => 'Admin PPID Utama',
            'email' => 'udmin@emonev.bekasikab.go.id',
            'password' => 'password123',
            'role' => 'admin',
            'nip' => '198001012005011001',
            'jabatan' => 'Kepala Bidang Informasi Publik',
            'phone' => '081234567890',
            'is_active' => true,
        ]);

        // ── 2. Create Sample Perangkat Daerah ───────────────
        $pdList = [
            ['kode' => 'DISKOMINFO', 'nama' => 'Dinas Komunikasi, Informatika, Statistik dan Persandian', 'singkatan' => 'Diskominfosantik'],
            ['kode' => 'DINKES', 'nama' => 'Dinas Kesehatan', 'singkatan' => 'Dinkes'],
            ['kode' => 'DISDIK', 'nama' => 'Dinas Pendidikan', 'singkatan' => 'Disdik'],
            ['kode' => 'DPUPR', 'nama' => 'Dinas Pekerjaan Umum dan Penataan Ruang', 'singkatan' => 'DPUPR'],
            ['kode' => 'DISHUB', 'nama' => 'Dinas Perhubungan', 'singkatan' => 'Dishub'],
            ['kode' => 'DINSOS', 'nama' => 'Dinas Sosial', 'singkatan' => 'Dinsos'],
            ['kode' => 'DISNAKER', 'nama' => 'Dinas Tenaga Kerja', 'singkatan' => 'Disnaker'],
            ['kode' => 'DLH', 'nama' => 'Dinas Lingkungan Hidup', 'singkatan' => 'DLH'],
            ['kode' => 'DISDUKCAPIL', 'nama' => 'Dinas Kependudukan dan Pencatatan Sipil', 'singkatan' => 'Disdukcapil'],
            ['kode' => 'DPMPTSP', 'nama' => 'Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu', 'singkatan' => 'DPMPTSP'],
            ['kode' => 'BAPPEDA', 'nama' => 'Badan Perencanaan Pembangunan Daerah', 'singkatan' => 'Bappeda'],
            ['kode' => 'BPKD', 'nama' => 'Badan Pengelolaan Keuangan Daerah', 'singkatan' => 'BPKD'],
            ['kode' => 'BKPSDM', 'nama' => 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia', 'singkatan' => 'BKPSDM'],
            ['kode' => 'INSPEKTORAT', 'nama' => 'Inspektorat Daerah', 'singkatan' => 'Inspektorat'],
            ['kode' => 'SETDA', 'nama' => 'Sekretariat Daerah', 'singkatan' => 'Setda'],
        ];

        $perangkatDaerahs = [];
        foreach ($pdList as $pd) {
            $perangkatDaerahs[] = PerangkatDaerah::create(array_merge($pd, [
                'alamat' => 'Jl. Ir. H. Juanda No.1, Bekasi',
                'is_active' => true,
            ]));
        }

        // ── 3. Create Penilai Users ─────────────────────────
        $penilaiNames = [
            'Dr. Ahmad Fauzi, M.Si',
            'Ir. Siti Rahmah, MT',
            'Drs. Budi Santoso, MM',
        ];

        foreach ($penilaiNames as $i => $name) {
            User::create([
                'name' => $name,
                'email' => 'penilai' . ($i + 1) . '@emonev.bekasikab.go.id',
                'password' => 'password123',
                'role' => 'penilai',
                'nip' => '19800101200501' . str_pad($i + 10, 4, '0', STR_PAD_LEFT),
                'jabatan' => 'Tim Penilai KIP',
                'is_active' => true,
            ]);
        }

        // ── 4. Create Peserta Users (1 per PD) ─────────────
        foreach ($perangkatDaerahs as $pd) {
            User::create([
                'name' => 'PPID ' . $pd->singkatan,
                'email' => strtolower($pd->kode) . '@emonev.bekasikab.go.id',
                'password' => 'password123',
                'role' => 'peserta',
                'jabatan' => 'PPID Pelaksana',
                'perangkat_daerah_id' => $pd->id,
                'is_active' => true,
            ]);
        }

        // ── 5. Create Active Periode ────────────────────────
        $periode = Periode::create([
            'tahun' => 2026,
            'nama' => 'Penilaian KIP Tahun 2026',
            'deskripsi' => 'Monitoring dan Evaluasi Keterbukaan Informasi Publik Perangkat Daerah Kabupaten Bekasi Tahun 2026',
            'status' => 'aktif',
            'tanggal_mulai_saq' => '2026-04-01',
            'tanggal_selesai_saq' => '2026-05-31',
            'tanggal_mulai_verifikasi' => '2026-06-01',
            'tanggal_selesai_verifikasi' => '2026-06-30',
            'tanggal_mulai_visitasi' => '2026-07-01',
            'tanggal_selesai_visitasi' => '2026-08-31',
            'tanggal_mulai_penilaian' => '2026-09-01',
            'tanggal_selesai_penilaian' => '2026-09-30',
        ]);

        // ── 6. Create Sample Indikators ─────────────────────
        $indikators = [
            ['kode' => 'IND-01', 'nama' => 'Pengumuman Informasi Publik secara Berkala', 'kategori' => 'Pengumuman', 'bobot' => 15, 'standar_bukti' => 'Bukti publikasi informasi di website, media sosial, atau papan pengumuman minimal 1x per bulan'],
            ['kode' => 'IND-02', 'nama' => 'Penyediaan Informasi Publik yang Wajib Tersedia Setiap Saat', 'kategori' => 'Penyediaan', 'bobot' => 15, 'standar_bukti' => 'Daftar informasi publik yang tersedia, SOP layanan informasi'],
            ['kode' => 'IND-03', 'nama' => 'Pelayanan Permohonan Informasi Publik', 'kategori' => 'Pelayanan', 'bobot' => 15, 'standar_bukti' => 'SOP permohonan informasi, register permohonan, rekap layanan'],
            ['kode' => 'IND-04', 'nama' => 'Pengelolaan Informasi dan Dokumentasi', 'kategori' => 'Tata Kelola', 'bobot' => 10, 'standar_bukti' => 'SK PPID, struktur organisasi PPID, program kerja PPID'],
            ['kode' => 'IND-05', 'nama' => 'Sarana dan Prasarana Layanan Informasi', 'kategori' => 'Sarana', 'bobot' => 10, 'standar_bukti' => 'Foto meja informasi, papan pengumuman, ruang layanan PPID'],
            ['kode' => 'IND-06', 'nama' => 'Ketersediaan Website dan Media Informasi Digital', 'kategori' => 'Digital', 'bobot' => 10, 'standar_bukti' => 'Screenshot website, media sosial resmi, data update terakhir'],
            ['kode' => 'IND-07', 'nama' => 'Penanganan Sengketa Informasi', 'kategori' => 'Sengketa', 'bobot' => 5, 'standar_bukti' => 'Laporan penanganan keberatan, sengketa informasi di Komisi Informasi'],
            ['kode' => 'IND-08', 'nama' => 'Laporan Layanan Informasi Publik', 'kategori' => 'Pelaporan', 'bobot' => 10, 'standar_bukti' => 'Laporan layanan informasi tahunan, rekap statistik layanan'],
            ['kode' => 'IND-09', 'nama' => 'Inovasi Layanan Informasi Publik', 'kategori' => 'Inovasi', 'bobot' => 5, 'standar_bukti' => 'Dokumentasi inovasi layanan, aplikasi/sistem informasi yang dikembangkan'],
            ['kode' => 'IND-10', 'nama' => 'Komitmen Pimpinan terhadap KIP', 'kategori' => 'Komitmen', 'bobot' => 5, 'standar_bukti' => 'SK Komitmen, arahan pimpinan terkait KIP, anggaran PPID'],
        ];

        foreach ($indikators as $i => $data) {
            Indikator::create(array_merge($data, [
                'periode_id' => $periode->id,
                'skor_maksimal' => 100,
                'urutan' => $i + 1,
                'is_active' => true,
            ]));
        }

        $this->call(KategoriIndikatorSeeder::class);

        echo "\n✅ Seeder completed!\n";
        echo "📧 Admin: admin@emonev.bekasikab.go.id / password123\n";
        echo "📧 Penilai 1: penilai1@emonev.bekasikab.go.id / password123\n";
        echo "📧 Peserta (Diskominfo): diskominfo@emonev.bekasikab.go.id / password123\n";
        echo "📊 Periode aktif: 2026\n";
        echo "📋 15 Perangkat Daerah, 10 Indikator, 3 Penilai\n";
    }
}
