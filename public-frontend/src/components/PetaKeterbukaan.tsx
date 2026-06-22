'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface KecValue {
  kecamatan: string;
  nilai: number;
}

// Simulated score data per kecamatan (will be replaced by real API data)
const defaultScores: KecValue[] = [
  { kecamatan: 'Muaragembong', nilai: 42 },
  { kecamatan: 'Babelan', nilai: 68 },
  { kecamatan: 'Tarumajaya', nilai: 55 },
  { kecamatan: 'Tambun Utara', nilai: 73 },
  { kecamatan: 'Bekasi', nilai: 85 },
  { kecamatan: 'Sukawangi', nilai: 38 },
  { kecamatan: 'Tambun Selatan', nilai: 78 },
  { kecamatan: 'Cibitung', nilai: 91 },
  { kecamatan: 'Sukakarya', nilai: 45 },
  { kecamatan: 'Cabangbungin', nilai: 30 },
  { kecamatan: 'Pebayuran', nilai: 52 },
  { kecamatan: 'Karangbahagia', nilai: 67 },
  { kecamatan: 'Cikarang Utara', nilai: 88 },
  { kecamatan: 'Cikarang Barat', nilai: 82 },
  { kecamatan: 'Setu', nilai: 60 },
  { kecamatan: 'Cikarang Pusat', nilai: 95 },
  { kecamatan: 'Kedungwaringin', nilai: 47 },
  { kecamatan: 'Cikarang Timur', nilai: 76 },
  { kecamatan: 'Sukatani', nilai: 35 },
  { kecamatan: 'Cikarang Selatan', nilai: 70 },
  { kecamatan: 'Serang Baru', nilai: 58 },
  { kecamatan: 'Cibarusah', nilai: 63 },
  { kecamatan: 'Bojongmangu', nilai: 28 },
];

function getKategori(nilai: number): string {
  if (nilai >= 90) return 'Sangat Informatif';
  if (nilai >= 70) return 'Informatif';
  if (nilai >= 50) return 'Cukup Informatif';
  if (nilai >= 30) return 'Kurang Informatif';
  return 'Tidak Informatif';
}

interface GeoFeature {
  type: string;
  properties: { kecamatan: string; kode: string };
  geometry: { type: string; coordinates: number[][][] };
}

export default function PetaKeterbukaan() {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [hoveredKec, setHoveredKec] = useState<string | null>(null);
  const [scores] = useState<KecValue[]>(defaultScores);
  const [geoData, setGeoData] = useState<{ type: string; features: GeoFeature[] } | null>(null);

  useEffect(() => {
    fetch('/bekasi-kecamatan.geojson')
      .then(r => r.json())
      .then(data => setGeoData(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!geoData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 700;
    const height = 500;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    // Color scale: white → red based on score
    const colorScale = d3.scaleSequential()
      .domain([0, 100])
      .interpolator(d3.interpolateReds);

    // Projection centered on Kab Bekasi
    const projection = d3.geoMercator()
      .center([107.05, -6.25])
      .scale(45000)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3.geoPath().projection(projection);

    // Score lookup
    const scoreMap = new Map(scores.map(s => [s.kecamatan, s.nilai]));

    // Defs for drop shadow
    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'shadow').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
    filter.append('feDropShadow').attr('dx', 0).attr('dy', 2).attr('stdDeviation', 3).attr('flood-color', 'rgba(0,0,0,0.15)');

    // Background
    svg.append('rect').attr('width', width).attr('height', height).attr('rx', 12).attr('fill', '#fef2f2');

    const g = svg.append('g');

    // Draw kecamatan polygons
    g.selectAll('path')
      .data(geoData.features)
      .enter()
      .append('path')
      .attr('d', (d: GeoFeature) => pathGenerator(d as unknown as d3.GeoPermissibleObjects) || '')
      .attr('fill', (d: GeoFeature) => {
        const val = scoreMap.get(d.properties.kecamatan) ?? 0;
        return colorScale(val) as string;
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .attr('cursor', 'pointer')
      .style('transition', 'all 0.2s ease')
      .on('mouseenter', function (event: MouseEvent, d: GeoFeature) {
        d3.select(this)
          .attr('stroke', '#dc2626')
          .attr('stroke-width', 3)
          .style('filter', 'url(#shadow)')
          .raise();

        setHoveredKec(d.properties.kecamatan);

        const tooltip = tooltipRef.current;
        if (tooltip) {
          const val = scoreMap.get(d.properties.kecamatan) ?? 0;
          const kat = getKategori(val);
          tooltip.innerHTML = `
            <div class="font-bold text-white">${d.properties.kecamatan}</div>
            <div class="text-red-200 text-xs mt-0.5">Skor: <span class="text-white font-bold text-sm">${val}</span>/100</div>
            <div class="text-red-200 text-xs">${kat}</div>
          `;
          tooltip.style.display = 'block';
        }
      })
      .on('mousemove', function (event: MouseEvent) {
        const tooltip = tooltipRef.current;
        const svgEl = svgRef.current;
        if (tooltip && svgEl) {
          const rect = svgEl.getBoundingClientRect();
          tooltip.style.left = `${event.clientX - rect.left + 15}px`;
          tooltip.style.top = `${event.clientY - rect.top - 10}px`;
        }
      })
      .on('mouseleave', function () {
        d3.select(this)
          .attr('stroke', '#fff')
          .attr('stroke-width', 1.5)
          .style('filter', 'none');
        setHoveredKec(null);
        if (tooltipRef.current) tooltipRef.current.style.display = 'none';
      });

    // Labels
    g.selectAll('text')
      .data(geoData.features)
      .enter()
      .append('text')
      .attr('x', (d: GeoFeature) => {
        const centroid = pathGenerator.centroid(d as unknown as d3.GeoPermissibleObjects);
        return centroid[0];
      })
      .attr('y', (d: GeoFeature) => {
        const centroid = pathGenerator.centroid(d as unknown as d3.GeoPermissibleObjects);
        return centroid[1];
      })
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '7')
      .attr('font-weight', '600')
      .attr('fill', (d: GeoFeature) => {
        const val = scoreMap.get(d.properties.kecamatan) ?? 0;
        return val > 60 ? '#fff' : '#991b1b';
      })
      .attr('pointer-events', 'none')
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .text((d: GeoFeature) => {
        const val = scoreMap.get(d.properties.kecamatan) ?? 0;
        return `${val}`;
      });

    // Small kecamatan name labels
    g.selectAll('.kec-label')
      .data(geoData.features)
      .enter()
      .append('text')
      .attr('class', 'kec-label')
      .attr('x', (d: GeoFeature) => pathGenerator.centroid(d as unknown as d3.GeoPermissibleObjects)[0])
      .attr('y', (d: GeoFeature) => pathGenerator.centroid(d as unknown as d3.GeoPermissibleObjects)[1] + 10)
      .attr('text-anchor', 'middle')
      .attr('font-size', '4.5')
      .attr('font-weight', '500')
      .attr('fill', (d: GeoFeature) => {
        const val = scoreMap.get(d.properties.kecamatan) ?? 0;
        return val > 60 ? 'rgba(255,255,255,0.8)' : '#7f1d1d';
      })
      .attr('pointer-events', 'none')
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .text((d: GeoFeature) => d.properties.kecamatan);

  }, [geoData, scores]);

  // Legend gradient
  const legendColors = Array.from({ length: 5 }, (_, i) => ({
    label: ['0-20', '20-40', '40-60', '60-80', '80-100'][i],
    color: d3.interpolateReds((i + 0.5) / 5),
  }));

  const sortedScores = [...scores].sort((a, b) => b.nilai - a.nilai);

  return (
    <section className="py-14 bg-gradient-to-b from-white to-red-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">🗺️ Peta Keterbukaan Informasi</h2>
          <p className="text-gray-500 text-sm mt-1">Kabupaten Bekasi — 23 Kecamatan</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* D3 Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 overflow-hidden relative">
              <svg ref={svgRef} className="w-full h-auto" />
              <div ref={tooltipRef} className="absolute pointer-events-none bg-red-900 text-white text-xs px-3 py-2 rounded-lg shadow-xl z-20" style={{ display: 'none' }} />

              {/* Color legend */}
              <div className="flex items-center justify-center gap-1 mt-4 flex-wrap">
                <span className="text-xs text-gray-500 mr-2">Skor:</span>
                {legendColors.map((l, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="w-6 h-4 rounded-sm" style={{ backgroundColor: l.color }} />
                    <span className="text-[10px] text-gray-500">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - ranking per kecamatan */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 text-sm">🏆</span>
                Ranking Kecamatan
              </h3>
              <div className="max-h-[420px] overflow-y-auto space-y-1 pr-1">
                {sortedScores.map((s, i) => {
                  const kat = getKategori(s.nilai);
                  const isHovered = hoveredKec === s.kecamatan;
                  return (
                    <div key={s.kecamatan}
                      onMouseEnter={() => setHoveredKec(s.kecamatan)}
                      onMouseLeave={() => setHoveredKec(null)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm cursor-pointer transition ${
                        isHovered ? 'bg-red-50 ring-1 ring-red-200' : 'hover:bg-gray-50'
                      }`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        i < 3 ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-500'
                      }`}>{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${isHovered ? 'text-red-700' : 'text-gray-800'}`}>{s.kecamatan}</p>
                        <p className="text-[10px] text-gray-400">{kat}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-sm font-bold ${s.nilai >= 70 ? 'text-red-600' : s.nilai >= 50 ? 'text-orange-500' : 'text-gray-400'}`}>{s.nilai}</span>
                      </div>
                      {/* Mini bar */}
                      <div className="w-12 h-2 rounded-full bg-gray-100 shrink-0 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${s.nilai}%`, backgroundColor: d3.interpolateReds(s.nilai / 100) }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats box */}
            <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-5 text-white">
              <p className="text-sm opacity-80">Rata-rata Skor</p>
              <p className="text-3xl font-extrabold mt-1">{Math.round(scores.reduce((sum, s) => sum + s.nilai, 0) / scores.length)}</p>
              <p className="text-xs opacity-60 mt-2">Dari 23 kecamatan di Kab. Bekasi</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
