import {
  CategoryMeta,
  ManeuverType,
  MapPoint,
  PlaceItem,
  RouteOption,
  RouteStep,
  SavedPlaceShortcut,
} from '../types/navigation';

// Logical map canvas dimensions (Jakarta Selatan - Senopati / SCBD / Blok M / Sudirman)
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 1200;

export const DRIVER_ORIGIN: MapPoint = { x: 420, y: 760 };

export const CATEGORY_META: CategoryMeta[] = [
  { id: 'makan', label: 'Makan', shortLabel: 'Makan', subtitle: 'Kafe & restoran' },
  { id: 'spbu', label: 'SPBU', shortLabel: 'SPBU', subtitle: 'BBM & pengisian EV' },
  { id: 'parkir', label: 'Parkir', shortLabel: 'Parkir', subtitle: 'Gedung & area parkir' },
  { id: 'rumah_sakit', label: 'Rumah Sakit', shortLabel: 'RS', subtitle: 'UGD & klinik 24 jam' },
];

export const PARK_POLYGONS: Array<{ id: string; name: string; points: string; labelPos?: MapPoint }> = [
  {
    id: 'gbk',
    name: 'Hutan Kota GBK',
    points: '90,190 290,175 335,340 275,455 110,435 65,305',
    labelPos: { x: 195, y: 318 },
  },
  {
    id: 'taman-mataram',
    name: 'Taman Mataram',
    points: '445,675 510,670 518,735 448,740',
  },
  {
    id: 'taman-langsat',
    name: 'Taman Langsat',
    points: '150,745 245,730 255,840 165,855',
    labelPos: { x: 202, y: 792 },
  },
  {
    id: 'taman-ayodia',
    name: 'Taman Ayodia',
    points: '250,910 315,905 322,960 252,968',
  },
  {
    id: 'scbd-plaza',
    name: 'Taman SCBD',
    points: '585,435 650,430 658,495 588,500',
  },
];

export const WATER_PATHS: string[] = [
  'M 800 -20 C 790 120, 825 220, 810 360 C 795 490, 840 610, 825 760 C 815 890, 770 1010, 785 1220',
];

export const BUILDING_BLOCKS: Array<{ x: number; y: number; w: number; h: number; r?: number }> = [
  // SCBD & Sudirman blocks
  { x: 465, y: 200, w: 72, h: 52, r: 6 },
  { x: 555, y: 195, w: 88, h: 60, r: 6 },
  { x: 465, y: 270, w: 75, h: 68, r: 6 },
  { x: 558, y: 272, w: 94, h: 72, r: 6 },
  { x: 675, y: 205, w: 76, h: 64, r: 6 },
  { x: 675, y: 290, w: 80, h: 66, r: 6 },
  // Mid Senopati / SCBD
  { x: 465, y: 425, w: 85, h: 58, r: 6 },
  { x: 465, y: 500, w: 70, h: 64, r: 6 },
  { x: 555, y: 520, w: 96, h: 56, r: 6 },
  { x: 678, y: 425, w: 78, h: 68, r: 6 },
  { x: 678, y: 515, w: 74, h: 62, r: 6 },
  // South Senopati & Gunawarman
  { x: 455, y: 780, w: 68, h: 56, r: 5 },
  { x: 545, y: 775, w: 72, h: 58, r: 5 },
  { x: 640, y: 778, w: 84, h: 62, r: 5 },
  { x: 455, y: 860, w: 76, h: 64, r: 5 },
  { x: 552, y: 858, w: 72, h: 68, r: 5 },
  { x: 646, y: 862, w: 82, h: 60, r: 5 },
  // West Blok M / Hang Tuah
  { x: 255, y: 520, w: 88, h: 62, r: 6 },
  { x: 262, y: 605, w: 82, h: 58, r: 6 },
  { x: 145, y: 540, w: 84, h: 64, r: 6 },
  { x: 145, y: 630, w: 80, h: 62, r: 6 },
  { x: 280, y: 750, w: 84, h: 66, r: 5 },
  { x: 280, y: 836, w: 82, h: 52, r: 5 },
  { x: 345, y: 925, w: 80, h: 60, r: 5 },
  // East / Gatot Subroto side
  { x: 855, y: 205, w: 85, h: 72, r: 6 },
  { x: 855, y: 315, w: 82, h: 68, r: 6 },
  { x: 860, y: 520, w: 84, h: 66, r: 6 },
  { x: 858, y: 650, w: 80, h: 76, r: 6 },
  { x: 850, y: 805, w: 90, h: 68, r: 6 },
];

export const SECONDARY_ROADS: string[] = [
  // Horizontal local streets
  'M 40 258 L 960 258',
  'M 40 495 L 775 495',
  'M 365 595 L 775 595',
  'M 60 660 L 760 660',
  'M 255 835 L 765 835',
  'M 60 995 L 960 995',
  // Vertical local streets
  'M 135 160 L 135 1140',
  'M 265 460 L 265 1140',
  'M 545 140 L 545 1120',
  'M 665 140 L 665 1120',
  'M 760 120 L 760 1140',
  'M 910 100 L 910 1120',
];

export const ARTERIAL_ROADS: string[] = [
  // Jl. Jenderal Sudirman (major N-S spine)
  'M 420 0 L 420 1200',
  // Jl. Gatot Subroto (east-west expressway corridor)
  'M 0 380 L 1000 380',
  // Jl. Senopati (east-west)
  'M 35 760 L 985 760',
  // Jl. Wolter Monginsidi
  'M 60 900 L 960 900',
  // Jl. Asia Afrika / Hang Tuah
  'M 0 155 L 980 155',
  // Jl. Trunojoyo / Gunawarman
  'M 360 40 L 360 1160',
];

export const HIGHWAY_ROADS: string[] = [
  // Elevated Tol Dalam Kota arc near Gatot Subroto
  'M 0 356 L 1000 356',
];

export const ROAD_LABELS: Array<{ text: string; x: number; y: number; rotate?: number; major?: boolean }> = [
  { text: 'Jl. Jend. Sudirman', x: 420, y: 215, rotate: -90, major: true },
  { text: 'Jl. Gatot Subroto', x: 640, y: 380, major: true },
  { text: 'Jl. Senopati', x: 605, y: 752, major: true },
  { text: 'Jl. Wolter Monginsidi', x: 585, y: 893, major: false },
  { text: 'Jl. Asia Afrika', x: 575, y: 147, major: false },
  { text: 'Jl. Sisingamangaraja', x: 352, y: 615, rotate: -90, major: false },
  { text: 'Jl. Gunawarman', x: 537, y: 625, rotate: -90, major: false },
  { text: 'Jl. Suryo', x: 657, y: 825, rotate: -90, major: false },
];

export const PLACES: PlaceItem[] = [
  // MAKAN
  {
    id: 'makan-kopi-senopati',
    name: 'Kopi Tuku Senopati',
    category: 'makan',
    address: 'Jl. Senopati No. 32, Kebayoran Baru',
    district: 'Senopati',
    distanceKm: 0.7,
    etaMinutes: 4,
    openStatus: 'Buka hingga 22.00',
    detailNote: 'Parkir motor tersedia',
    position: { x: 545, y: 742 },
  },
  {
    id: 'makan-sate-taichan',
    name: 'Sate Senayan Gunawarman',
    category: 'makan',
    address: 'Jl. Gunawarman No. 18, Kebayoran Baru',
    district: 'Gunawarman',
    distanceKm: 1.2,
    etaMinutes: 6,
    openStatus: 'Buka hingga 23.00',
    detailNote: 'Valet & area luas',
    position: { x: 545, y: 640 },
  },
  {
    id: 'makan-warung-scbd',
    name: 'Dapur Nusantara SCBD',
    category: 'makan',
    address: 'Kawasan SCBD Lot 11, Jl. Jend. Sudirman',
    district: 'SCBD',
    distanceKm: 2.1,
    etaMinutes: 9,
    openStatus: 'Buka 07.00–21.30',
    detailNote: 'Makan di tempat & bawa pulang',
    position: { x: 545, y: 495 },
  },
  {
    id: 'makan-gultik-blokm',
    name: 'Kuliner Blok M Plaza',
    category: 'makan',
    address: 'Jl. Bulungan No. 76, Blok M',
    district: 'Blok M',
    distanceKm: 1.9,
    etaMinutes: 8,
    openStatus: 'Buka hingga 22.30',
    detailNote: 'Akses langsung dari parkiran',
    position: { x: 265, y: 895 },
  },

  // SPBU
  {
    id: 'spbu-pertamina-sudirman',
    name: 'SPBU Pertamina Sudirman',
    category: 'spbu',
    address: 'Jl. Jend. Sudirman Kav. 48',
    district: 'Sudirman',
    distanceKm: 1.1,
    etaMinutes: 5,
    openStatus: 'Buka 24 jam',
    detailNote: 'Pertamax, Dexlite & SPKLU',
    position: { x: 420, y: 495 },
  },
  {
    id: 'spbu-shell-wolter',
    name: 'SPBU Shell Wolter Monginsidi',
    category: 'spbu',
    address: 'Jl. Wolter Monginsidi No. 64',
    district: 'Petogogan',
    distanceKm: 1.4,
    etaMinutes: 6,
    openStatus: 'Buka 24 jam',
    detailNote: 'V-Power & isi angin gratis',
    position: { x: 665, y: 900 },
  },
  {
    id: 'spbu-bp-gatot',
    name: 'SPBU bp Gatot Subroto',
    category: 'spbu',
    address: 'Jl. Gatot Subroto Kav. 29',
    district: 'Mampang',
    distanceKm: 2.8,
    etaMinutes: 11,
    openStatus: 'Buka 24 jam',
    detailNote: 'Minimarket & mushola',
    position: { x: 760, y: 380 },
  },
  {
    id: 'spbu-spklu-senayan',
    name: 'SPKLU PLN Senayan',
    category: 'spbu',
    address: 'Jl. Asia Afrika Pintu 10',
    district: 'Senayan',
    distanceKm: 2.5,
    etaMinutes: 10,
    openStatus: 'Buka 24 jam',
    detailNote: 'DC fast charging 120 kW',
    position: { x: 360, y: 155 },
  },

  // PARKIR
  {
    id: 'parkir-ashta',
    name: 'Gedung Parkir Ashta SCBD',
    category: 'parkir',
    address: 'District 8 SCBD, Jl. Senopati',
    district: 'SCBD',
    distanceKm: 0.9,
    etaMinutes: 4,
    openStatus: '48 slot kosong',
    detailNote: 'Rp5.000/jam · Atap tertutup',
    position: { x: 485, y: 595 },
  },
  {
    id: 'parkir-senayan-park',
    name: 'Parkir Timur GBK',
    category: 'parkir',
    address: 'Jl. Pintu Satu Senayan',
    district: 'Senayan',
    distanceKm: 1.8,
    etaMinutes: 7,
    openStatus: '124 slot kosong',
    detailNote: 'Akses mudah untuk mobil besar',
    position: { x: 360, y: 380 },
  },
  {
    id: 'parkir-taman-ayodia',
    name: 'Parkir Umum Blok M Square',
    category: 'parkir',
    address: 'Jl. Melawai 5, Kebayoran Baru',
    district: 'Blok M',
    distanceKm: 1.6,
    etaMinutes: 7,
    openStatus: '62 slot kosong',
    detailNote: 'Buka 24 jam · Mobil & motor',
    position: { x: 360, y: 900 },
  },
  {
    id: 'parkir-menara-sudirman',
    name: 'Parkir Basement Menara Sudirman',
    category: 'parkir',
    address: 'Jl. Jend. Sudirman Kav. 60',
    district: 'Sudirman',
    distanceKm: 2.3,
    etaMinutes: 9,
    openStatus: '31 slot kosong',
    detailNote: 'Pembayaran nontunai',
    position: { x: 420, y: 258 },
  },

  // RUMAH SAKIT
  {
    id: 'rs-pertamina-pusat',
    name: 'RS Pusat Pertamina',
    category: 'rumah_sakit',
    address: 'Jl. Kyai Maja No. 43, Kebayoran Baru',
    district: 'Gunung',
    distanceKm: 1.7,
    etaMinutes: 6,
    openStatus: 'UGD 24 jam',
    detailNote: 'Akses ambulans langsung',
    position: { x: 265, y: 660 },
  },
  {
    id: 'rs-siloam-semanggi',
    name: 'RS Siloam MRCCC Semanggi',
    category: 'rumah_sakit',
    address: 'Jl. Garnisun Dalam No. 2–3',
    district: 'Karet Semanggi',
    distanceKm: 3.1,
    etaMinutes: 12,
    openStatus: 'UGD 24 jam',
    detailNote: 'Parkir darurat depan lobi',
    position: { x: 665, y: 380 },
  },
  {
    id: 'rs-brawijaya',
    name: 'RS Brawijaya Antasari',
    category: 'rumah_sakit',
    address: 'Jl. Taman Brawijaya No. 1',
    district: 'Cipete',
    distanceKm: 2.6,
    etaMinutes: 11,
    openStatus: 'UGD 24 jam',
    detailNote: 'Apotek & poli spesialis',
    position: { x: 545, y: 995 },
  },
  {
    id: 'rs-klinik-senopati',
    name: 'Klinik Utama Senopati',
    category: 'rumah_sakit',
    address: 'Jl. Suryo No. 24, Kebayoran Baru',
    district: 'Rawa Barat',
    distanceKm: 1.5,
    etaMinutes: 7,
    openStatus: 'Buka hingga 21.00',
    detailNote: 'Layanan dokter umum & lab',
    position: { x: 665, y: 760 },
  },

  // SAVED SHORTCUT DESTINATIONS
  {
    id: 'saved-home',
    name: 'Rumah — Kemang Timur',
    category: 'parkir',
    address: 'Jl. Wolter Monginsidi No. 19, Kebayoran Baru',
    district: 'Kebayoran Baru',
    distanceKm: 3.4,
    etaMinutes: 12,
    openStatus: 'Tersimpan',
    detailNote: 'Lewat Jl. Gunawarman',
    position: { x: 665, y: 995 },
    shortcutType: 'home',
  },
  {
    id: 'saved-work',
    name: 'Kantor — Menara Sudirman',
    category: 'parkir',
    address: 'Jl. Jend. Sudirman Kav. 52, SCBD',
    district: 'SCBD',
    distanceKm: 4.8,
    etaMinutes: 14,
    openStatus: 'Tersimpan',
    detailNote: 'Lewat Jl. Jend. Sudirman',
    position: { x: 665, y: 258 },
    shortcutType: 'work',
  },
];

export const SAVED_SHORTCUTS: SavedPlaceShortcut[] = [
  { id: 'sc-home', label: 'Rumah', subtitle: '12 mnt · 3,4 km', type: 'home', placeId: 'saved-home' },
  { id: 'sc-work', label: 'Kantor', subtitle: '14 mnt · 4,8 km', type: 'work', placeId: 'saved-work' },
];

export const DEFAULT_DEMO_PLACE_ID = 'saved-work';

// Generates realistic Manhattan-grid aligned routes along our drawn road network
export function buildRoutesForDestination(place: PlaceItem): RouteOption[] {
  const start = DRIVER_ORIGIN; // (420, 760)
  const end = place.position;

  const isNorth = end.y < start.y - 40;
  const isSouth = end.y > start.y + 40;

  if (place.id === 'saved-work') {
    const primaryPolyline: MapPoint[] = [
      { x: 420, y: 760 },
      { x: 420, y: 660 },
      { x: 420, y: 595 },
      { x: 420, y: 495 },
      { x: 420, y: 380 },
      { x: 545, y: 380 },
      { x: 665, y: 380 },
      { x: 665, y: 258 },
    ];
    const primarySteps: RouteStep[] = [
      {
        id: 'step-1',
        maneuver: 'straight',
        instruction: 'Lurus di Jl. Jend. Sudirman',
        nextRoad: 'Menuju Jl. Gatot Subroto',
        distanceMeters: 650,
        pointIndex: 0,
        speedLimitKmh: 50,
        lanes: [
          { direction: 'left', active: false },
          { direction: 'straight', active: true },
          { direction: 'right', active: true },
        ],
      },
      {
        id: 'step-2',
        maneuver: 'right',
        instruction: 'Belok kanan ke Jl. Gatot Subroto',
        nextRoad: 'Tetap di lajur kiri',
        distanceMeters: 280,
        pointIndex: 4,
        speedLimitKmh: 40,
        lanes: [
          { direction: 'straight', active: false },
          { direction: 'right', active: true },
          { direction: 'right', active: true },
        ],
      },
      {
        id: 'step-3',
        maneuver: 'left',
        instruction: 'Belok kiri ke Jl. Suryo Utara',
        nextRoad: 'Tujuan di sisi kanan',
        distanceMeters: 220,
        pointIndex: 6,
        speedLimitKmh: 35,
        lanes: [
          { direction: 'left', active: true },
          { direction: 'straight', active: false },
        ],
      },
      {
        id: 'step-4',
        maneuver: 'arrive',
        instruction: 'Anda tiba di Menara Sudirman',
        nextRoad: 'Pintu parkir di sebelah kanan',
        distanceMeters: 0,
        pointIndex: 7,
        speedLimitKmh: 15,
      },
    ];

    const altPolyline: MapPoint[] = [
      { x: 420, y: 760 },
      { x: 545, y: 760 },
      { x: 545, y: 595 },
      { x: 545, y: 495 },
      { x: 665, y: 495 },
      { x: 665, y: 380 },
      { x: 665, y: 258 },
    ];

    return [
      {
        id: 'route-fastest',
        label: 'Tercepat',
        durationMinutes: 14,
        distanceKm: 4.8,
        trafficStatus: 'Lancar',
        trafficSummary: 'Lewat Jl. Jend. Sudirman',
        polyline: primaryPolyline,
        trafficSegments: [{ from: 2, to: 3, level: 'moderate' }],
        steps: primarySteps,
      },
      {
        id: 'route-alt',
        label: 'Alternatif',
        durationMinutes: 17,
        distanceKm: 5.2,
        trafficStatus: 'Padat merayap',
        trafficSummary: 'Lewat Jl. Gunawarman',
        polyline: altPolyline,
        trafficSegments: [{ from: 2, to: 4, level: 'slow' }],
        steps: [
          {
            id: 'alt-1',
            maneuver: 'right',
            instruction: 'Belok kanan ke Jl. Senopati',
            nextRoad: 'Menuju Jl. Gunawarman',
            distanceMeters: 320,
            pointIndex: 0,
            speedLimitKmh: 40,
          },
          {
            id: 'alt-2',
            maneuver: 'left',
            instruction: 'Belok kiri ke Jl. Gunawarman',
            nextRoad: 'Ikuti jalan lurus',
            distanceMeters: 540,
            pointIndex: 1,
            speedLimitKmh: 35,
          },
          {
            id: 'alt-3',
            maneuver: 'right',
            instruction: 'Belok kanan menuju SCBD Timur',
            nextRoad: 'Ambil lajur kiri',
            distanceMeters: 260,
            pointIndex: 3,
            speedLimitKmh: 30,
          },
          {
            id: 'alt-4',
            maneuver: 'left',
            instruction: 'Belok kiri menuju tujuan',
            nextRoad: 'Menara Sudirman di kanan',
            distanceMeters: 380,
            pointIndex: 4,
            speedLimitKmh: 35,
          },
          {
            id: 'alt-5',
            maneuver: 'arrive',
            instruction: 'Anda tiba di Menara Sudirman',
            nextRoad: 'Pintu parkir di sebelah kanan',
            distanceMeters: 0,
            pointIndex: 6,
            speedLimitKmh: 15,
          },
        ],
      },
    ];
  }

  // Generic crisp orthogonal routing along our road grid
  const midY = isNorth ? Math.min(start.y, end.y + 100) : isSouth ? start.y : start.y;
  const polyline: MapPoint[] = [start];
  if (Math.abs(end.x - start.x) > 10 && Math.abs(end.y - start.y) > 10) {
    if (isNorth) {
      polyline.push({ x: start.x, y: end.y });
    } else {
      polyline.push({ x: end.x, y: midY });
    }
  }
  if (polyline[polyline.length - 1].x !== end.x || polyline[polyline.length - 1].y !== end.y) {
    polyline.push(end);
  }

  // Subdivide for smoother camera/marker animation
  const densePolyline: MapPoint[] = [];
  for (let i = 0; i < polyline.length - 1; i++) {
    const a = polyline[i];
    const b = polyline[i + 1];
    const segs = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 90));
    for (let s = 0; s < segs; s++) {
      densePolyline.push({
        x: a.x + ((b.x - a.x) * s) / segs,
        y: a.y + ((b.y - a.y) * s) / segs,
      });
    }
  }
  densePolyline.push(end);

  const turnIndex = polyline.length > 2 ? Math.floor(densePolyline.length * 0.55) : -1;
  const firstStepDir: ManeuverType =
    end.y < start.y - 30 ? 'straight' : end.x > start.x + 20 ? 'right' : end.x < start.x - 20 ? 'left' : 'straight';
  const turnDir: ManeuverType = isNorth
    ? end.x > start.x
      ? 'right'
      : 'left'
    : end.y > start.y
      ? end.x > start.x
        ? 'right'
        : 'left'
      : 'straight';

  const steps: RouteStep[] = [
    {
      id: `${place.id}-s1`,
      maneuver: firstStepDir,
      instruction:
        firstStepDir === 'right'
          ? 'Belok kanan menuju Jl. Senopati'
          : firstStepDir === 'left'
            ? 'Belok kiri ke Jl. Senopati'
            : 'Lurus di Jl. Jend. Sudirman',
      nextRoad: `Menuju ${place.district}`,
      distanceMeters: Math.max(200, Math.round(place.distanceKm * 550)),
      pointIndex: 0,
      speedLimitKmh: 45,
      lanes: [
        { direction: 'left', active: turnDir === 'left' },
        { direction: 'straight', active: true },
        { direction: 'right', active: turnDir === 'right' },
      ],
    },
  ];

  if (turnIndex > 0) {
    steps.push({
      id: `${place.id}-s2`,
      maneuver: turnDir,
      instruction:
        turnDir === 'right'
          ? `Belok kanan arah ${place.district}`
          : turnDir === 'left'
            ? `Belok kiri arah ${place.district}`
            : `Tetap lurus ke ${place.district}`,
      nextRoad: place.address,
      distanceMeters: Math.max(150, Math.round(place.distanceKm * 450)),
      pointIndex: turnIndex,
      speedLimitKmh: 35,
      lanes: [
        { direction: turnDir === 'left' ? 'left' : 'straight', active: true },
        { direction: turnDir === 'right' ? 'right' : 'straight', active: true },
      ],
    });
  }

  steps.push({
    id: `${place.id}-arr`,
    maneuver: 'arrive',
    instruction: `Anda tiba di ${place.name}`,
    nextRoad: place.openStatus,
    distanceMeters: 0,
    pointIndex: densePolyline.length - 1,
    speedLimitKmh: 15,
  });

  return [
    {
      id: `${place.id}-fast`,
      label: 'Tercepat',
      durationMinutes: place.etaMinutes,
      distanceKm: place.distanceKm,
      trafficStatus: place.distanceKm > 2.4 ? 'Sedang' : 'Lancar',
      trafficSummary: `Lewat ${place.district}`,
      polyline: densePolyline,
      steps,
    },
  ];
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
  }
  const rounded = Math.max(10, Math.round(meters / 10) * 10);
  return `${rounded} m`;
}

export function formatKm(km: number): string {
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function formatArrivalClock(minutesFromNow: number): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() + Math.max(0, Math.round(minutesFromNow)));
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function interpolatePoint(polyline: MapPoint[], progress: number): { point: MapPoint; angleDeg: number } {
  if (polyline.length === 0) return { point: DRIVER_ORIGIN, angleDeg: 0 };
  if (polyline.length === 1) return { point: polyline[0], angleDeg: 0 };

  const clamped = Math.max(0, Math.min(1, progress));
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < polyline.length - 1; i++) {
    const len = Math.hypot(polyline[i + 1].x - polyline[i].x, polyline[i + 1].y - polyline[i].y);
    segLengths.push(len);
    total += len;
  }

  const target = clamped * total;
  let acc = 0;
  for (let i = 0; i < segLengths.length; i++) {
    if (acc + segLengths[i] >= target || i === segLengths.length - 1) {
      const localT = segLengths[i] > 0 ? (target - acc) / segLengths[i] : 0;
      const a = polyline[i];
      const b = polyline[i + 1];
      const x = a.x + (b.x - a.x) * localT;
      const y = a.y + (b.y - a.y) * localT;
      // 0 deg = facing North (up)
      const angleDeg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
      return { point: { x, y }, angleDeg };
    }
    acc += segLengths[i];
  }

  return { point: polyline[polyline.length - 1], angleDeg: 0 };
}

export function getPolylineLength(polyline: MapPoint[], fromIdx = 0, toIdx?: number): number {
  const end = toIdx ?? polyline.length - 1;
  let total = 0;
  for (let i = Math.max(0, fromIdx); i < Math.min(polyline.length - 1, end); i++) {
    total += Math.hypot(polyline[i + 1].x - polyline[i].x, polyline[i + 1].y - polyline[i].y);
  }
  return total;
}

export function getProgressForIndex(polyline: MapPoint[], index: number): number {
  const total = getPolylineLength(polyline, 0, polyline.length - 1);
  if (total === 0) return 0;
  return getPolylineLength(polyline, 0, index) / total;
}
