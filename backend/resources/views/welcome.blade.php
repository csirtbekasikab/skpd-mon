<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $settings['app_name'] ?? 'E-Monev KIP Kabupaten Bekasi' }}</title>
    
    @if(isset($settings['favicon']))
        <link rel="icon" href="{{ asset('storage/' . $settings['favicon']) }}" type="image/x-icon">
    @endif
    
    <!-- SEO Meta Tags -->
    <meta name="description" content="{{ $settings['app_description'] ?? 'Sistem Monitoring dan Evaluasi Keterbukaan Informasi Publik Perangkat Daerah Kabupaten Bekasi' }}">
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=inter:300,400,500,600,700,800&display=swap" rel="stylesheet" />

    <!-- Leaflet CSS -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />

    <!-- Scripts -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>

    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #f8fafc; /* slate-50 */
            color: #0f172a; /* slate-900 */
        }
        .glass-nav {
            background: rgba(255, 255, 255, 0.85);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border-bottom: 1px solid rgba(226, 232, 240, 0.8);
        }
        .glass-card {
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 1);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
        }
        /* Leaflet Light mode styling */
        .leaflet-container { background-color: #f1f5f9 !important; font-family: 'Inter', sans-serif; }
        .leaflet-popup-content-wrapper { background: #ffffff; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 0.75rem; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
        .leaflet-popup-tip { background: #ffffff; border: 1px solid #e2e8f0; }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        
        /* Slider Overlay */
        .slider-overlay {
            background: linear-gradient(to top, rgba(15,23,42,0.9) 0%, rgba(15,23,42,0.4) 50%, rgba(15,23,42,0.1) 100%);
        }
    </style>
</head>
<body class="antialiased selection:bg-blue-500 selection:text-white relative">

    <!-- Navigation -->
    <nav x-data="{ open: false, scrolled: false }" 
         @scroll.window="scrolled = (window.pageYOffset > 20) ? true : false"
         :class="{ 'glass-nav shadow-sm': scrolled, 'bg-white border-b border-slate-200': !scrolled }" 
         class="fixed w-full z-50 transition-all duration-300">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-20">
                <div class="flex items-center gap-3">
                    @if(isset($settings['logo']) && $settings['logo'])
                        <img src="{{ asset('storage/' . $settings['logo']) }}" alt="Logo" class="w-12 h-12 object-contain" />
                    @else
                        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                        </div>
                    @endif
                    <div class="flex flex-col justify-center">
                        <span class="text-lg font-extrabold tracking-tight text-slate-900 leading-tight">
                            {{ explode(' ', $settings['app_name'] ?? 'E-Monev KIP')[0] }} <span class="text-blue-600">{{ implode(' ', array_slice(explode(' ', $settings['app_name'] ?? 'E-Monev KIP Kabupaten Bekasi'), 1)) }}</span>
                        </span>
                        <span class="text-xs text-slate-500 font-medium">Monitoring Keterbukaan Informasi</span>
                    </div>
                </div>
                
                <!-- Desktop Menu -->
                <div class="hidden md:flex items-center space-x-8">
                    <a href="#beranda" class="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">Beranda</a>
                    <a href="#peta" class="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">Peta</a>
                    <a href="#peringkat" class="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">Peringkat KIP</a>
                    <a href="/login" class="inline-flex items-center justify-center px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                        🔐 Login Peserta
                    </a>
                </div>

                <!-- Mobile menu button -->
                <div class="md:hidden flex items-center">
                    <button @click="open = !open" class="text-slate-600 hover:text-blue-600 focus:outline-none bg-slate-100 p-2 rounded-lg">
                        <svg class="h-6 w-6" x-show="!open" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                        <svg class="h-6 w-6" x-cloak x-show="open" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
            </div>
        </div>

        <!-- Mobile Menu -->
        <div x-cloak x-show="open" class="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-xl">
            <div class="px-4 pt-2 pb-6 space-y-2 flex flex-col">
                <a href="#beranda" class="block px-4 py-3 text-base font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg">Beranda</a>
                <a href="#peta" class="block px-4 py-3 text-base font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg">Peta</a>
                <a href="#peringkat" class="block px-4 py-3 text-base font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg">Peringkat KIP</a>
                <a href="/login" class="mt-4 w-full inline-flex items-center justify-center px-6 py-3 text-base font-bold text-white bg-blue-600 rounded-xl shadow-md">
                    🔐 Login Peserta
                </a>
            </div>
        </div>
    </nav>

    <!-- Hero Section -->
    <section id="beranda" class="relative pt-20">
        @php
            // If there are no sliders in DB, create a default fallback slider array
            $displaySliders = $sliders->count() > 0 ? $sliders : collect([(object)[
                'judul' => ($settings['app_name'] ?? 'E-Monev KIP') . ' Kabupaten Bekasi',
                'deskripsi' => $settings['app_description'] ?? 'Sistem Monitoring dan Evaluasi Keterbukaan Informasi Publik secara transparan dan akuntabel.',
                'gambar' => null,
                'link' => null
            ]]);
        @endphp

        <div x-data="{ activeSlide: 0, slides: {{ $displaySliders->count() }} }" x-init="setInterval(() => { activeSlide = (activeSlide + 1) % slides }, 5000)" class="relative h-[450px] md:h-[550px] lg:h-[600px] overflow-hidden bg-slate-900">
            @foreach($displaySliders as $index => $slide)
                <div class="absolute inset-0 transition-opacity duration-1000 ease-in-out" 
                     :class="{ 'opacity-100 z-10': activeSlide === {{ $index }}, 'opacity-0 z-0': activeSlide !== {{ $index }} }">
                    
                    @if($slide->gambar)
                        <img src="{{ asset('storage/' . $slide->gambar) }}" alt="{{ $slide->judul }}" class="w-full h-full object-cover transform transition-transform duration-[10000ms]" :class="{ 'scale-105': activeSlide === {{ $index }}, 'scale-100': activeSlide !== {{ $index }} }" />
                    @else
                        <!-- Default Gradient Background if no image is provided -->
                        <div class="w-full h-full bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 transform transition-transform duration-[10000ms]" :class="{ 'scale-105': activeSlide === {{ $index }}, 'scale-100': activeSlide !== {{ $index }} }">
                            <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(circle at 2px 2px, white 1px, transparent 0); background-size: 32px 32px;"></div>
                        </div>
                    @endif
                    
                    <div class="absolute inset-0 slider-overlay"></div>
                    <div class="absolute bottom-0 left-0 w-full pb-16 pt-32 px-4 md:pb-24">
                        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
                            <div class="max-w-3xl">
                                <h2 class="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 drop-shadow-md leading-tight" 
                                    x-show="activeSlide === {{ $index }}" x-transition:enter="transition ease-out duration-700 delay-100" x-transition:enter-start="opacity-0 translate-y-4" x-transition:enter-end="opacity-100 translate-y-0">
                                    {{ $slide->judul }}
                                </h2>
                                @if($slide->deskripsi)
                                    <p class="text-lg md:text-xl text-slate-200 drop-shadow mb-8"
                                       x-show="activeSlide === {{ $index }}" x-transition:enter="transition ease-out duration-700 delay-300" x-transition:enter-start="opacity-0 translate-y-4" x-transition:enter-end="opacity-100 translate-y-0">
                                        {{ $slide->deskripsi }}
                                    </p>
                                @endif
                                @if($slide->link)
                                    <div x-show="activeSlide === {{ $index }}" x-transition:enter="transition ease-out duration-700 delay-500" x-transition:enter-start="opacity-0 translate-y-4" x-transition:enter-end="opacity-100 translate-y-0">
                                        <a href="{{ $slide->link }}" target="_blank" class="inline-flex items-center justify-center px-6 py-3 text-sm font-bold text-slate-900 bg-white rounded-full hover:bg-blue-50 hover:text-blue-600 transition-all shadow-lg">Selengkapnya &rarr;</a>
                                    </div>
                                @elseif(!$slide->gambar)
                                    <!-- Fallback button to scroll to ranking if it's the default slide -->
                                    <div x-show="activeSlide === {{ $index }}" x-transition:enter="transition ease-out duration-700 delay-500" x-transition:enter-start="opacity-0 translate-y-4" x-transition:enter-end="opacity-100 translate-y-0">
                                        <a href="#peringkat" class="inline-flex items-center justify-center px-6 py-3 text-sm font-bold text-slate-900 bg-white rounded-full hover:bg-blue-50 hover:text-blue-600 transition-all shadow-lg">Lihat Peringkat &rarr;</a>
                                    </div>
                                @endif
                            </div>
                        </div>
                    </div>
                </div>
            @endforeach
            <!-- Dots -->
            @if($displaySliders->count() > 1)
            <div class="absolute bottom-6 left-0 w-full flex justify-center gap-2 z-20">
                @foreach($displaySliders as $index => $slide)
                    <button @click="activeSlide = {{ $index }}" :class="activeSlide === {{ $index }} ? 'w-8 bg-blue-500' : 'w-2 bg-white/60 hover:bg-white'" class="h-2 rounded-full transition-all duration-300"></button>
                @endforeach
            </div>
            @endif
        </div>
    </section>

    <!-- Stats Section -->
    <section class="py-12 bg-slate-50 relative z-10 border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 text-center">
                <div class="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-100 transition-all duration-300">
                    <div class="w-14 h-14 mx-auto bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    </div>
                    <div class="text-5xl font-black text-slate-900 mb-2">{{ $totalPd }}</div>
                    <div class="text-sm text-slate-500 font-bold uppercase tracking-wider">Perangkat Daerah</div>
                </div>
                <div class="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-100 transition-all duration-300">
                    <div class="w-14 h-14 mx-auto bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div class="text-5xl font-black text-slate-900 mb-2">{{ $totalDinilai }}</div>
                    <div class="text-sm text-slate-500 font-bold uppercase tracking-wider">Sudah Dinilai</div>
                </div>
                <div class="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-purple-100 transition-all duration-300">
                    <div class="w-14 h-14 mx-auto bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
                        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div class="text-4xl lg:text-5xl font-black text-slate-900 mb-2 truncate px-2" title="{{ $periode?->nama ?? '-' }}">{{ $periode?->nama ?? '-' }}</div>
                    <div class="text-sm text-slate-500 font-bold uppercase tracking-wider">Periode Aktif</div>
                </div>
            </div>
        </div>
    </section>

    <!-- Map Section -->
    <section id="peta" class="py-20 lg:py-24 bg-white relative">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12">
                <span class="text-blue-600 font-bold uppercase tracking-wider text-sm mb-2 block">Peta Wilayah</span>
                <h2 class="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Peta Keterbukaan Informasi</h2>
                <p class="text-slate-600 max-w-2xl mx-auto text-lg">
                    Visualisasi pemetaan nilai keterbukaan informasi per kecamatan di wilayah Kabupaten Bekasi.
                </p>
            </div>
            
            <div class="bg-slate-50 rounded-3xl p-2 md:p-4 shadow-lg border border-slate-200 relative">
                <!-- Map Container -->
                <div id="map" class="w-full h-[450px] md:h-[600px] rounded-2xl relative z-0 border border-slate-200 overflow-hidden">
                    <!-- Loading state -->
                    <div id="map-loader" class="absolute inset-0 z-[1000] bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center">
                        <div class="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p class="text-slate-600 font-bold animate-pulse">Memuat Data Spasial...</p>
                    </div>
                </div>
                
                <!-- Legend -->
                <div class="absolute bottom-6 left-6 z-[400] bg-white p-5 rounded-2xl shadow-xl border border-slate-100 hidden md:block">
                    <h4 class="font-bold text-slate-900 mb-3 text-sm border-b border-slate-100 pb-2">Legenda Kategori</h4>
                    <div class="space-y-2.5 text-sm font-medium text-slate-600">
                        <div class="flex items-center gap-3"><span class="w-4 h-4 rounded-full shadow-sm" style="background: #0ea5e9;"></span> Sangat Informatif (90-100)</div>
                        <div class="flex items-center gap-3"><span class="w-4 h-4 rounded-full shadow-sm" style="background: #3b82f6;"></span> Informatif (70-89.9)</div>
                        <div class="flex items-center gap-3"><span class="w-4 h-4 rounded-full shadow-sm" style="background: #f59e0b;"></span> Cukup Informatif (50-69.9)</div>
                        <div class="flex items-center gap-3"><span class="w-4 h-4 rounded-full shadow-sm" style="background: #f97316;"></span> Kurang Informatif (30-49.9)</div>
                        <div class="flex items-center gap-3"><span class="w-4 h-4 rounded-full shadow-sm" style="background: #ef4444;"></span> Tidak Informatif (< 30)</div>
                        <div class="flex items-center gap-3 mt-1 pt-1 border-t border-slate-100"><span class="w-4 h-4 rounded-full shadow-sm border border-slate-300" style="background: #f8fafc;"></span> Belum Dinilai</div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Ranking Section -->
    <section id="peringkat" class="py-20 lg:py-24 bg-slate-50 border-t border-slate-200 relative">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
                <span class="text-blue-600 font-bold uppercase tracking-wider text-sm mb-2 block">Papan Peringkat</span>
                <h2 class="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Peringkat KIP Perangkat Daerah</h2>
                <p class="text-slate-600 max-w-2xl mx-auto text-lg">
                    Daftar peringkat keterbukaan informasi publik untuk periode {{ $periode?->nama ?? '-' }}
                </p>
            </div>

            @if(count($ranking) > 0)
                <!-- Top 3 Podium -->
                @if(count($ranking) >= 3)
                <div class="flex items-end justify-center gap-4 md:gap-8 mb-16 px-4">
                    @php
                        $podium = [$ranking[1], $ranking[0], $ranking[2]];
                        $heights = ['h-32', 'h-48', 'h-24'];
                        $medals = ['🥈', '🥇', '🥉'];
                        $bgs = ['from-slate-200 to-slate-300 border-slate-300', 'from-amber-200 to-yellow-400 border-yellow-400', 'from-orange-200 to-orange-400 border-orange-400'];
                    @endphp
                    @foreach($podium as $i => $r)
                    <div class="text-center w-32 md:w-44">
                        <span class="text-4xl md:text-5xl block mb-3 drop-shadow-md">{{ $medals[$i] }}</span>
                        <div class="bg-white rounded-xl p-3 shadow-sm border border-slate-100 mb-4 h-20 flex flex-col justify-center">
                            <p class="text-xs md:text-sm font-bold text-slate-800 line-clamp-2 leading-tight" title="{{ $r['perangkat_daerah'] }}">{{ $r['perangkat_daerah'] }}</p>
                        </div>
                        <div class="{{ $heights[$i] }} w-full rounded-t-2xl bg-gradient-to-t {{ $bgs[$i] }} border-t border-l border-r flex items-center justify-center shadow-lg relative overflow-hidden">
                            <div class="absolute inset-0 bg-white/20"></div>
                            <span class="text-3xl md:text-4xl font-black text-slate-800 drop-shadow-sm relative z-10">{{ $r['total_skor'] }}</span>
                        </div>
                    </div>
                    @endforeach
                </div>
                @endif

                <!-- Full Table -->
                <div class="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 border-b border-slate-200">
                                    <th class="px-6 py-5 font-bold text-slate-600 uppercase tracking-wider text-xs w-16 text-center">Rank</th>
                                    <th class="px-6 py-5 font-bold text-slate-600 uppercase tracking-wider text-xs">Perangkat Daerah</th>
                                    <th class="px-6 py-5 font-bold text-slate-600 uppercase tracking-wider text-xs">Kategori</th>
                                    <th class="px-6 py-5 font-bold text-slate-600 uppercase tracking-wider text-xs text-center">Skor</th>
                                    <th class="px-6 py-5 font-bold text-slate-600 uppercase tracking-wider text-xs text-center">Hasil</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                @foreach($ranking as $r)
                                    @php
                                        $kategoriColors = [
                                            'Sangat Informatif' => 'bg-sky-100 text-sky-700 border border-sky-200',
                                            'Informatif' => 'bg-blue-100 text-blue-700 border border-blue-200',
                                            'Cukup Informatif' => 'bg-amber-100 text-amber-700 border border-amber-200',
                                            'Kurang Informatif' => 'bg-orange-100 text-orange-700 border border-orange-200',
                                            'Tidak Informatif' => 'bg-red-100 text-red-700 border border-red-200',
                                        ];
                                        $badgeClass = $kategoriColors[$r['kategori_hasil']] ?? 'bg-slate-100 text-slate-600 border border-slate-200';
                                        
                                        $rankBg = '';
                                        if($r['rank'] == 1) $rankBg = 'bg-yellow-100 text-yellow-700 font-bold';
                                        elseif($r['rank'] == 2) $rankBg = 'bg-slate-200 text-slate-700 font-bold';
                                        elseif($r['rank'] == 3) $rankBg = 'bg-orange-100 text-orange-800 font-bold';
                                        else $rankBg = 'bg-slate-50 text-slate-500 font-semibold';
                                    @endphp
                                    <tr class="hover:bg-slate-50 transition-colors group">
                                        <td class="px-6 py-4 text-center">
                                            <span class="inline-flex w-8 h-8 items-center justify-center rounded-full {{ $rankBg }}">
                                                {{ $r['rank'] }}
                                            </span>
                                        </td>
                                        <td class="px-6 py-4 font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{{ $r['perangkat_daerah'] }}</td>
                                        <td class="px-6 py-4 text-sm font-medium text-slate-500 capitalize">{{ str_replace('_', ' ', $r['kategori']) }}</td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="text-lg font-black text-slate-800">{{ $r['total_skor'] }}</span>
                                        </td>
                                        <td class="px-6 py-4 text-center">
                                            <span class="inline-flex px-3 py-1.5 rounded-full text-xs font-bold {{ $badgeClass }}">
                                                {{ $r['kategori_hasil'] }}
                                            </span>
                                        </td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                </div>
            @else
                <div class="bg-white rounded-3xl p-12 shadow-sm border border-slate-200 text-center">
                    <div class="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900 mb-2">Belum Ada Peringkat</h3>
                    <p class="text-slate-500">Data peringkat keterbukaan informasi belum tersedia untuk periode saat ini atau belum di-publish.</p>
                </div>
            @endif
        </div>
    </section>

    <!-- Footer -->
    <footer class="bg-slate-900 pt-16 pb-8 border-t-4 border-blue-600">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-10">
                <div class="flex items-center justify-center gap-3 mb-6">
                    @if(isset($settings['logo']) && $settings['logo'])
                        <img src="{{ asset('storage/' . $settings['logo']) }}" alt="Logo" class="w-10 h-10 object-contain brightness-0 invert" />
                    @else
                        <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                        </div>
                    @endif
                    <span class="text-2xl font-extrabold text-white">{{ explode(' ', $settings['app_name'] ?? 'E-Monev')[0] }}</span>
                </div>
                <p class="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
                    {{ $settings['footer_text'] ?? '© ' . date('Y') . ' PPID Utama Kabupaten Bekasi — Diskominfosantik. Hak Cipta Dilindungi.' }}
                </p>
            </div>
            <div class="border-t border-slate-800 pt-8 mt-8 flex flex-col md:flex-row justify-center items-center gap-4 text-sm text-slate-500">
                <a href="/login" class="hover:text-white transition-colors">Login Aplikasi</a>
                <span class="hidden md:inline">•</span>
                <a href="#beranda" class="hover:text-white transition-colors">Beranda</a>
                <span class="hidden md:inline">•</span>
                <a href="#peta" class="hover:text-white transition-colors">Peta</a>
            </div>
        </div>
    </footer>

    <!-- Leaflet JS -->
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>

    <!-- Map Initialization -->
    <script>
        const dbScores = @json($mapScores ?? []);
        
        function getScore(kecName) {
            if(!kecName) return null;
            const match = dbScores.find(s => s.kecamatan.toLowerCase() === kecName.toLowerCase() || kecName.toLowerCase().includes(s.kecamatan.toLowerCase()));
            return match ? match.nilai : null;
        }

        function getColor(skor) {
            if (skor === null) return '#f8fafc'; // slate-50 (no data)
            if (skor >= 90) return '#0ea5e9'; // sky-500
            if (skor >= 70) return '#3b82f6'; // blue-500
            if (skor >= 50) return '#f59e0b'; // amber-500
            if (skor >= 30) return '#f97316'; // orange-500
            return '#ef4444'; // red-500
        }
        
        function getKategori(skor) {
            if (skor === null) return 'Belum Dinilai';
            if (skor >= 90) return 'Sangat Informatif';
            if (skor >= 70) return 'Informatif';
            if (skor >= 50) return 'Cukup Informatif';
            if (skor >= 30) return 'Kurang Informatif';
            return 'Tidak Informatif';
        }

        document.addEventListener('DOMContentLoaded', function() {
            const map = L.map('map').setView([-6.2333, 107.0500], 11);

            // Light basemap for white theme
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(map);

            fetch('/bekasi-kecamatan.geojson')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('map-loader').style.display = 'none';

                    const geoJsonLayer = L.geoJSON(data, {
                        style: function (feature) {
                            const props = feature.properties || {};
                            const kecName = props.KECAMATAN || props.kecamatan || props.NAMOBJ || props.NAME || Object.values(props)[0] || '';
                            const skor = getScore(kecName);
                            const color = getColor(skor);

                            return {
                                color: skor === null ? '#cbd5e1' : '#ffffff', // border color
                                weight: 1.5,
                                opacity: 1,
                                fillColor: color,
                                fillOpacity: skor === null ? 0.4 : 0.85,
                                className: 'transition-all duration-300'
                            };
                        },
                        onEachFeature: function (feature, layer) {
                            const props = feature.properties || {};
                            const kecName = props.KECAMATAN || props.kecamatan || props.NAMOBJ || props.NAME || Object.values(props)[0] || 'Wilayah';
                            
                            const skor = getScore(kecName);
                            const kategori = getKategori(skor);
                            
                            let popupContent = `
                                <div class="p-3 min-w-[160px] text-center">
                                    <h3 class="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2 text-sm uppercase">${kecName}</h3>
                                    <div class="mt-2 space-y-1">
                                        <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider">Skor Total</p>
                                        <p class="text-4xl font-black text-blue-600 leading-none py-1">${skor !== null ? skor : '-'}</p>
                                        <p class="text-xs font-bold mt-2 px-2 py-1 bg-slate-100 text-slate-700 rounded-full inline-block">${kategori}</p>
                                    </div>
                                </div>
                            `;
                            
                            layer.bindPopup(popupContent, { closeButton: false });
                            
                            layer.on({
                                mouseover: function(e) {
                                    const layer = e.target;
                                    layer.setStyle({
                                        fillOpacity: 1,
                                        weight: 2,
                                        color: '#2563eb' // blue-600 border on hover
                                    });
                                    if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
                                        layer.bringToFront();
                                    }
                                    layer.openPopup(e.latlng);
                                },
                                mouseout: function(e) {
                                    geoJsonLayer.resetStyle(e.target);
                                    layer.closePopup();
                                }
                            });
                        }
                    }).addTo(map);
                    
                    if (data.features && data.features.length > 0) {
                        map.fitBounds(geoJsonLayer.getBounds(), { padding: [50, 50] });
                    }
                })
                .catch(error => {
                    console.error('Error loading map data:', error);
                    const loader = document.getElementById('map-loader');
                    loader.innerHTML = `
                        <div class="text-red-500 mb-2">
                            <svg class="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <p class="text-red-500 font-bold text-center px-4">Gagal memuat data spasial.</p>
                    `;
                });
        });
    </script>
</body>
</html>
