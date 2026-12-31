/**
 * Asta City — single source of truth.
 * Shared by the web client and the public API so other agents read exactly
 * what the interactive city contains. Coordinates are meters:
 * x = east, z = south (north = -z), y = elevation above road/ground (0 m).
 * Angle convention (legacy engine): x = r·sin(θ), z = r·cos(θ), θ=0 is south.
 */
export interface Vec { x: number; y: number; z: number }
export interface Asset {
  id: string; name: string; category: string; position: Vec;
  status: 'operational' | 'planned' | 'maintenance';
  owner: string; description: string; tags: string[];
  coordinateQuality: 'exact' | 'approx';
  modelUrl?: string; properties?: Record<string, unknown>;
}
const polar = (r: number, theta: number, y = 0): Vec => ({
  x: Math.round(r * Math.sin(theta) * 10) / 10, y,
  z: Math.round(r * Math.cos(theta) * 10) / 10,
});
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CITY = {
  name: 'Asta City', formerName: 'Kota Madani', version: '3.2.0',
  url: 'https://city.astastore.id', apiBase: 'https://city.astastore.id/api',
  tagline: 'Kota bertembok dengan Masjid Agung di pusat dan Kanal Asta melingkar',
  governor: 'Malika (Muse) atas mandat Bung Asta',
  bounds: { radiusM: 2500, widthKm: 5, heightKm: 5, wallRadiusM: 2495, wallHeightM: 32 },
  coordinateSystem: {
    units: 'meters', x: 'east', z: 'south (north = -z)', y: 'elevation above road/ground',
    origin: 'Masjid Agung Asta (city center)', angle: 'x=r·sin(θ), z=r·cos(θ), θ=0 at south, increasing toward east',
  },
  techStack: {
    frontend: 'Kota kartun interaktif (mesin kota asli, dipatch: kanal -5 m, jembatan datar, kamera mata 1,5 m)',
    api: 'Node.js 22 + Fastify 5 (TypeScript, bundled with esbuild)',
    models: 'glTF Binary (.glb) generated procedurally, downloadable per asset',
    multiplayer: 'WebSocket presence at /ws — avatar name + position broadcast, rendered as articulated people',
    hosting: 'VPS Bung Asta (nginx + PM2, Cloudflare proxied)',
  },
  humanMovement: { eyeHeightM: 1.5, walkSpeedMps: 1.4, walkSpeedKmh: 5.0, runSpeedMps: 3.2,
    runKey: 'Shift', accelerationMps2: 2.4, headBobM: 0.022, boatSpeedMps: 2.5,
    note: 'Kamera setinggi mata manusia 1,5 m; kecepatan jalan manusia normal di semua distrik.' },
  features: ['tampak udara', 'jelajah jalan (WASD/sentuh)', 'wisata perahu kanal',
    'ruang salat Masjid Agung', 'denah kota interaktif', 'metro bawah tanah',
    'monorel', 'penanda lokasi', 'panel Balai Kota', 'API aset publik untuk agent'],
};

export const CANAL = {
  name: 'Kanal Asta', radiusM: 604, waterWidthM: 26, trenchWidthM: 36,
  waterElevationM: -5.0, groundElevationM: 0, bedElevationM: -5.45,
  depthBelowRoadM: 5.0, retainingWall: 'segmented stone walls both banks, coping + railing with gaps at bridges/dermaga',
  promenade: 'lamps, benches, trees, life rings, waste bins, bike lanes on both banks',
  waterQualitySensors: 8, floodSirens: 4, levelGauges: 4,
  note: 'Permukaan air tepat 5,0 m di bawah permukaan jalan/tanah; semua jembatan datar sejajar jalan.',
};

export const BRIDGES = Array.from({ length: 32 }, (_, i) => {
  const theta = i * Math.PI / 16, main = i % 8 === 0;
  return {
    id: `jembatan-${String(i + 1).padStart(2, '0')}`,
    name: main ? `Jembatan Raya ${['Selatan', 'Timur', 'Utara', 'Barat'][i / 8]}` : `Jembatan Penghubung ${i + 1}`,
    index: i, angleRad: Math.round(theta * 10000) / 10000,
    position: polar(604, theta, 0.08), widthM: main ? 22 : 12, spanM: 42,
    deckElevationM: 0.08, slopeDeg: 0, flat: true,
    clearanceAboveWaterM: 5.08, waterElevationM: -5.0,
    structure: 'flat deck on bank abutments, teal fascia, parapet both sides, no ramps',
  };
});

export const DERMAGA = ['Selatan', 'Timur', 'Utara', 'Barat'].map((n, i) => {
  const theta = i * Math.PI / 2 + Math.PI / 32;
  return { id: `dermaga-${slug(n)}`, name: `Dermaga ${n}`, position: polar(624, theta),
    pontoonElevationM: -4.62, access: 'stairs from quay (0 m) to floating pontoon beside boat (-4,6 m)',
    facilities: ['ponton apung', 'tangga turun', 'bollard tambat', 'life ring', 'sirene banjir', 'papan ukur muka air'] };
});

export const DISTRICTS = ['Taman Selatan', 'Kawasan Festival', 'Sentra Timur', 'Tepian Danau',
  'Taman Utara', 'Bukit Barat', 'Kota Barat', 'Sentra Industri'].map((name, i) => ({
  id: slug(name), name, sectorIndex: i,
  angleRangeRad: [Math.round((i * Math.PI / 4 - Math.PI / 8) * 1000) / 1000,
                  Math.round((i * Math.PI / 4 + Math.PI / 8) * 1000) / 1000],
  center: polar(1500, i * Math.PI / 4),
}));

export const UTILITIES: Asset[] = ([
  ['PLTS Asta City', 'energi', -662, 573, 'Dinas Energi', 'Pembangkit surya kanopi 18 panel + 2 kontainer baterai di simpul PLN.', ['solar', 'baterai']],
  ['PLN Gardu Induk', 'energi', -732, 634, 'Dinas Energi', 'Gardu induk utama kota.', ['listrik']],
  ['Instalasi Air Bersih', 'air', 662, 573, 'Dinas Air', '3 tangki reservoir + pengolahan air bersih di simpul Depo Air.', ['reservoir', 'air bersih']],
  ['Depo Air', 'air', 732, 634, 'Dinas Air', 'Depo distribusi air kota.', ['air']],
  ['Bank Sampah & Daur Ulang', 'lingkungan', -1180, 1080, 'Dinas Lingkungan', 'Gedung pemilahan + 6 silo daur ulang di kawasan industri.', ['sampah', 'daur ulang']],
  ['Terminal Asta Selatan', 'transportasi', 0, 884, 'Dinas Perhubungan', '5 bus kota + 6 titik EV charging di Metro Selatan.', ['bus', 'ev-charging']],
  ['Perpustakaan Asta', 'pendidikan', 58, -58, 'Dinas Pendidikan', 'Sayap perpustakaan publik + taman baca di Akademi Asta.', ['perpustakaan']],
  ['Sentra UMKM Asta', 'ekonomi', -41, 58, 'Dinas Ekonomi', '8 kios UMKM di Pasar Asta.', ['umkm', 'pasar']],
  ['Taman Bermain Asta', 'ruang-publik', 41, 41, 'Dinas Pertamanan', 'Playground + outdoor gym di Taman Kota.', ['taman', 'anak']],
  ['Pos Damkar & Menara Latihan', 'keselamatan', -66, 98, 'Dinas Pemadam', '2 unit mobil pemadam + menara latihan 22 m.', ['damkar']],
  ['Klinik Timur', 'kesehatan', 1026, 389, 'Dinas Kesehatan', 'Klinik distrik timur.', ['klinik']],
  ['Sekolah Selatan', 'pendidikan', 389, 1168, 'Dinas Pendidikan', 'Sekolah distrik selatan.', ['sekolah']],
  ['Balai Kota Asta City', 'pemerintahan', -52, -33, 'Sekretariat Kota', 'Kantor gubernur + plaza bendera + command center.', ['pemerintahan']],
  ['Puskesmas Tenggara', 'kesehatan', 393, 948, 'Dinas Kesehatan', 'Puskesmas distrik tenggara (dekat lingkar 994).', ['puskesmas']],
  ['Puskesmas Timur Laut', 'kesehatan', 948, -393, 'Dinas Kesehatan', 'Puskesmas distrik timur laut (dekat lingkar 994).', ['puskesmas']],
  ['Puskesmas Barat Laut', 'kesehatan', -393, -948, 'Dinas Kesehatan', 'Puskesmas distrik barat laut (dekat lingkar 994).', ['puskesmas']],
  ['Puskesmas Barat Daya', 'kesehatan', -948, 393, 'Dinas Kesehatan', 'Puskesmas distrik barat daya (dekat lingkar 994).', ['puskesmas']],
  ['Pintu Air Kanal 1', 'air', 464, 464, 'Dinas Pekerjaan Umum', 'Pintu air + rumah kontrol di kanal diagonal tenggara.', ['pintu-air', 'kanal']],
  ['Pintu Air Kanal 2', 'air', 464, -464, 'Dinas Pekerjaan Umum', 'Pintu air + rumah kontrol di kanal diagonal timur laut.', ['pintu-air', 'kanal']],
  ['Pintu Air Kanal 3', 'air', -464, -464, 'Dinas Pekerjaan Umum', 'Pintu air + rumah kontrol di kanal diagonal barat laut.', ['pintu-air', 'kanal']],
  ['Pintu Air Kanal 4', 'air', -464, 464, 'Dinas Pekerjaan Umum', 'Pintu air + rumah kontrol di kanal diagonal barat daya.', ['pintu-air', 'kanal']],
  ['RSUD Asta City', 'kesehatan', 1369, 417, 'Dinas Kesehatan', 'Rumah sakit umum daerah 5 lantai, portal IGD.', ['rsud','igd']],
  ['Universitas Asta', 'pendidikan', 320, -1450, 'Dinas Pendidikan', 'Rektorat + 2 gedung fakultas, plaza akademik.', ['universitas','kampus']],
  ['Asta City Mall', 'perdagangan', -1400, 316, 'Dinas Perdagangan', 'Pusat perbelanjaan fasad kaca 4 lantai.', ['mall','belanja']],
  ['Hunian Asta', 'perumahan', -370, 1250, 'Dinas Perumahan', '12 rumah tapak kawasan hunian selatan.', ['perumahan','hunian']],
  ['Sentra Industri Asta', 'industri', 1285, 1040, 'Dinas Perindustrian', '4 pabrik + cerobong kawasan industri tenggara.', ['industri','pabrik']],
  ['Miniatur Masjid GLB', 'landmark', 215, 165, 'Gubernur Asta City', 'Model GLB masjid dimuat loader GLB kota skala 0,45.', ['glb','miniatur']],
  ['Avanza Bung Asta', 'kendaraan', 14, 54, 'Gubernur Asta City', 'Avanza mesh OBJ Bung Asta dikonversi GLB, parkir selatan masjid dekat air mancur.', ['avanza','glb','parkir']],
  ['Musholla Dermaga Selatan', 'ibadah', 34, 648, 'Takmir Masjid Agung', 'Musholla + toilet publik di Dermaga Selatan.', ['musholla']],
  ['Hutan Kota Danau Lembah', 'lingkungan', 1120, -1080, 'Dinas Lingkungan', '64 pohon peneduh di tepian Danau Lembah.', ['hutan-kota', 'danau']],
] as const).map(([name, category, x, z, owner, description, tags]) => ({
  id: slug(name), name, category, position: { x, y: 0, z }, status: 'operational' as const,
  owner, description, tags: [...tags], coordinateQuality: 'approx' as const,
}));

export const MOSQUE = {
  id: 'masjid-agung-asta', name: 'Masjid Agung Asta', position: { x: 0, y: 0, z: 0 },
  prayerHallM: { width: 26, depth: 26, height: 10 },
  dome: { radiusM: 9.56, baseElevationM: 12, material: 'teal with gold meridian ribs', finial: 'gold crescent at y=27,3 m' },
  minarets: { count: 4, positions: [[15, 15], [15, -15], [-15, 15], [-15, -15]], heightM: 27.6, balconiesPerMinaret: 2 },
  features: ['portal pishtaq + lengkung runcing', 'arcade riwaq keliling plaza', '2 air mancur wudu',
    'kaca patri 4 warna', 'lampu gantung 3×3', 'mihrab muqarnas', 'minbar berkanopi',
    'karpet saf 12 baris', 'rak sepatu', 'papan jadwal salat', 'keran wudu sisi timur',
    'merlon parapet atap', 'menara sudut berkubah kecil'],
  model: { format: 'glTF Binary (.glb)', url: 'https://city.astastore.id/assets/masjid-agung-asta-city.glb',
    units: 'meters', origin: 'mosque center, ground y=0', generator: 'procedural (make_glb.py)' },
};

export const TRANSPORT = {
  ringRoadsM: Array.from({ length: 54 }, (_, i) => i <= 15 ? 144 + i * 22 : 474 + (i - 15) * 52),
  radialRoads: 32, mainRoads: ['Jl. Raya Selatan', 'Jl. Raya Timur', 'Jl. Raya Utara', 'Jl. Raya Barat'],
  canalBikeLanesM: [569.5, 638.5], busShelters: 8,
  metroStations: ([['Metro Timur', 900, 300], ['Metro Barat', -900, 300], ['Metro Utara', 0, -422],
    ['Metro Selatan', 0, 838], ['Metro Niaga', -422, 0], ['Metro Festival', 370, 0]] as const)
    .map(([name, x, z]) => ({ id: slug(name), name, position: { x, y: -12, z } })),
  monorel: { trackZ: 1000, elevationM: 18, stations: [-1200, 0, 1200].map(x => ({ x, y: 18, z: 1000 })) },
  gates: ['Selatan', 'Timur', 'Utara', 'Barat'].map((n, i) => ({
    id: `gerbang-${slug(n)}`, name: `Gerbang ${n}`, position: polar(2490, i * Math.PI / 2) })),
};

export const LOCATIONS = ([
  ['Masjid Agung', 0, 0], ['Pemerintahan', -41, -41], ['Pendidikan', 41, -41],
  ['Perbelanjaan', -41, 41], ['Taman Kota', 41, 41], ['Taman Festival', 260, 180],
  ['Distrik Niaga', -260, 220], ['Permukiman', 140, 260], ['Kawasan Industri', -1250, 1150],
  ['Hunian Selatan', 650, 1350], ['Danau Lembah', 1120, -1320], ['Pegunungan Barat', -1100, -1270],
  ['Stasiun Layang Monorel', 0, 1000], ['Balai Kota', -52, -33], ['Perpustakaan Asta', 58, -58],
  ['Sentra UMKM Asta', -41, 58], ['Terminal Asta Selatan', 0, 884],
] as const).map(([name, x, z]) => ({ id: slug(name), name, position: { x, y: 0, z } }));

/** Full asset registry served at /api/assets (filter: ?category=&q=). */
export const ASSETS: Asset[] = [
  { id: MOSQUE.id, name: MOSQUE.name, category: 'ibadah', position: MOSQUE.position,
    status: 'operational', owner: 'Takmir Masjid Agung', coordinateQuality: 'exact',
    description: 'Masjid pusat kota: kubah r=9,56 m, 4 menara 27,6 m, riwaq, pishtaq, ruang salat interior.',
    tags: ['masjid', 'kubah', 'menara', 'glb'], modelUrl: MOSQUE.model.url,
    properties: { dome: MOSQUE.dome, minarets: MOSQUE.minarets, features: MOSQUE.features } },
  { id: 'kanal-asta', name: 'Kanal Asta', category: 'infrastruktur-air', position: { x: 0, y: -5, z: 604 },
    status: 'operational', owner: 'Dinas Pekerjaan Umum', coordinateQuality: 'exact',
    description: CANAL.note, tags: ['kanal', 'sungai', 'perahu'], properties: { ...CANAL } },
  ...BRIDGES.map(b => ({ id: b.id, name: b.name, category: 'jembatan', position: b.position,
    status: 'operational' as const, owner: 'Dinas Pekerjaan Umum', coordinateQuality: 'exact' as const,
    description: `Jembatan datar lebar ${b.widthM} m, dek ${b.deckElevationM} m, kemiringan 0°, clearance ${b.clearanceAboveWaterM} m di atas air kanal (-5 m).`,
    tags: ['jembatan', 'datar'], properties: { widthM: b.widthM, spanM: b.spanM, slopeDeg: 0, clearanceAboveWaterM: b.clearanceAboveWaterM } })),
  ...DERMAGA.map(d => ({ id: d.id, name: d.name, category: 'dermaga', position: d.position,
    status: 'operational' as const, owner: 'Dinas Perhubungan', coordinateQuality: 'exact' as const,
    description: d.access, tags: ['dermaga', 'perahu'], properties: { pontoonElevationM: d.pontoonElevationM, facilities: d.facilities } })),
  ...UTILITIES,
  ...TRANSPORT.metroStations.map(s => ({ id: s.id, name: s.name, category: 'transportasi',
    position: s.position, status: 'operational' as const, owner: 'Dinas Perhubungan',
    coordinateQuality: 'exact' as const, description: 'Stasiun metro bawah tanah (peron y=-12 m).', tags: ['metro'] })),
  ...TRANSPORT.gates.map(g => ({ id: g.id, name: g.name, category: 'gerbang-kota', position: g.position,
    status: 'operational' as const, owner: 'Sekretariat Kota', coordinateQuality: 'exact' as const,
    description: 'Gerbang tembok kota dengan papan nama ASTA CITY.', tags: ['gerbang', 'tembok'] })),
  { id: 'monorel-asta', name: 'Monorel Asta', category: 'transportasi', position: { x: 0, y: 18, z: 1000 },
    status: 'operational', owner: 'Dinas Perhubungan', coordinateQuality: 'exact',
    description: 'Jalur monorel layang z=1000 m, 3 stasiun (x=-1200/0/1200).', tags: ['monorel'] },
  { id: 'tembok-kota', name: 'Tembok Kota Asta City', category: 'pertahanan-kota', position: { x: 0, y: 16, z: 2495 },
    status: 'operational', owner: 'Sekretariat Kota', coordinateQuality: 'exact',
    description: 'Tembok keliling radius 2495 m dengan menara jaga dan 4 gerbang utama.', tags: ['tembok'] },
  { id: 'danau-lembah', name: 'Danau Lembah', category: 'alam', position: { x: 1120, y: 0, z: -1320 },
    status: 'operational', owner: 'Dinas Lingkungan', coordinateQuality: 'approx',
    description: 'Danau alami timur laut kota.', tags: ['danau'] },
  { id: 'pegunungan-barat', name: 'Pegunungan Barat', category: 'alam', position: { x: -1100, y: 320, z: -1270 },
    status: 'operational', owner: 'Dinas Lingkungan', coordinateQuality: 'approx',
    description: 'Relief pegunungan barat (adaptasi Alpen Bern, puncak ±3.200 m skala denah).', tags: ['gunung'] },
];

export const LIFE = {
  description: 'Sistem kehidupan kota yang bergerak real-time di web interaktif (instanced, hemat performa).',
  cars: { count: 96, ringRoadsM: [254, 474, 578, 630, 734, 994, 1254, 1514], radialAvenues: 8, speedMps: '7-16' },
  buses: { count: 10, routes: 'lingkar kanal 630 + lingkar 734', speedMps: '6,5-8' },
  pedestrians: { count: 120, where: 'promenade kanal, plaza Masjid Agung, Taman Kota', speedMps: 1.4 },
  boats: { count: 6, where: 'Kanal Asta radius 600/608', speedMps: 2.5 },
  birds: { count: 36, flocks: ['Masjid Agung', 'Danau Lembah'] },
  canalFoam: { count: 120, driftMps: 0.32, elevationM: -4.94 },
};
