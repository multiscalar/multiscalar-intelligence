import { type P, circle, poly } from "./draw";

// The Earth the zoom's worlds sit on (market.ts, compute.ts): the globe in
// metres, the continents roughly by latitude and longitude, Britain and its
// neighbours a little closer.

export type LL = [number, number];

export const R = 6371000;

// The globe in metres, orthographic, centred on one place: metres east and
// south of it, null on the far side of the Earth. Each world centres it on
// its own origin, so its finest detail gets the smallest numbers.
export function earth(lat0: number, lon0: number) {
  const LAT0 = (lat0 * Math.PI) / 180;
  const LON0 = (lon0 * Math.PI) / 180;
  function globe(lat: number, lon: number): P | null {
    const p = (lat * Math.PI) / 180;
    const l = (lon * Math.PI) / 180 - LON0;
    const c = Math.sin(LAT0) * Math.sin(p) + Math.cos(LAT0) * Math.cos(p) * Math.cos(l);
    if (c < 0) return null;
    return [
      R * Math.cos(p) * Math.sin(l),
      -R * (Math.cos(LAT0) * Math.sin(p) - Math.sin(LAT0) * Math.cos(p) * Math.cos(l)),
    ];
  }
  const G = (lat: number, lon: number): P => globe(lat, lon) ?? [0, 0];

  // A great circle between two places, sampled, as visible runs.
  function route(a: LL, b: LL): P[][] {
    const toV = ([la, lo]: LL) => {
      const p = (la * Math.PI) / 180;
      const l = (lo * Math.PI) / 180;
      return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
    };
    const va = toV(a);
    const vb = toV(b);
    const w = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
    const out: P[][] = [];
    let cur: P[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const k1 = Math.sin((1 - t) * w) / Math.sin(w);
      const k2 = Math.sin(t * w) / Math.sin(w);
      const v = [k1 * va[0] + k2 * vb[0], k1 * va[1] + k2 * vb[1], k1 * va[2] + k2 * vb[2]];
      const q = globe(
        (Math.atan2(v[2], Math.hypot(v[0], v[1])) * 180) / Math.PI,
        (Math.atan2(v[1], v[0]) * 180) / Math.PI,
      );
      if (q) cur.push(q);
      else if (cur.length) {
        out.push(cur);
        cur = [];
      }
    }
    if (cur.length) out.push(cur);
    return out.filter((r) => r.length > 2);
  }

  return { globe, G, route };
}

export type Earth = ReturnType<typeof earth>;

// ---------- Britain and its neighbours ----------

export const GB: LL[] = [
  [50.0, -5.6],
  [50.3, -4.2],
  [50.6, -3.4],
  [50.7, -2.0],
  [50.8, -0.8],
  [50.8, 0.3],
  [51.1, 1.3],
  [51.4, 1.4],
  [51.8, 1.0],
  [52.3, 1.7],
  [52.9, 1.6],
  [53.0, 0.3],
  [53.6, 0.1],
  [54.1, -0.2],
  [54.6, -1.1],
  [55.6, -1.6],
  [56.0, -2.6],
  [56.3, -2.7],
  [57.0, -2.0],
  [57.6, -1.8],
  [57.7, -3.5],
  [58.6, -3.1],
  [58.6, -5.0],
  [57.6, -5.8],
  [56.8, -5.9],
  [56.0, -5.6],
  [55.4, -5.6],
  [55.0, -5.0],
  [54.7, -3.6],
  [54.2, -3.2],
  [53.4, -3.0],
  [53.3, -4.6],
  [52.8, -4.7],
  [52.1, -4.4],
  [51.7, -5.2],
  [51.6, -4.0],
  [51.4, -3.2],
  [51.2, -4.2],
  [50.6, -4.8],
];
export const IRL: LL[] = [
  [51.5, -9.8],
  [52.1, -6.4],
  [53.4, -6.1],
  [54.1, -6.0],
  [55.3, -6.4],
  [55.2, -7.6],
  [54.6, -8.7],
  [53.5, -10.1],
  [52.6, -9.9],
];

// The continent across the Channel, from Brittany to the Baltic.
export const EUR: LL[] = [
  [49.5, -1.9],
  [49.7, -1.0],
  [50.0, 1.4],
  [51.0, 2.0],
  [51.4, 3.4],
  [52.3, 4.5],
  [53.2, 5.0],
  [53.5, 6.5],
  [53.8, 8.2],
  [55.0, 8.3],
  [56.5, 8.2],
  [57.6, 10.0],
  [56.1, 12.4],
  [54.5, 13.5],
  [54.2, 18.0],
  [47.0, 18.0],
  [47.0, -2.0],
  [48.6, -4.6],
  [48.7, -1.6],
];

// ---------- The continents ----------

// Continents, roughly, by latitude and longitude: enough to read as the
// Earth when drawn as a field of dots.
export const LANDS: LL[][] = [
  // North America
  [
    [70, -165],
    [71, -156],
    [70, -141],
    [69, -130],
    [70, -120],
    [68, -110],
    [68, -98],
    [72, -95],
    [69, -85],
    [66, -87],
    [63, -90],
    [58, -94],
    [55, -82],
    [58, -77],
    [62, -78],
    [60, -70],
    [58, -62],
    [53, -56],
    [47, -53],
    [45, -61],
    [44, -66],
    [42, -70],
    [41, -72],
    [39, -74],
    [35, -76],
    [32, -80],
    [30, -81],
    [26, -80],
    [25, -81],
    [29, -83],
    [30, -88],
    [29, -94],
    [26, -97],
    [22, -98],
    [19, -96],
    [18, -94],
    [21, -90],
    [21, -87],
    [18, -88],
    [15, -84],
    [11, -84],
    [9, -79],
    [8, -77],
    [7, -78],
    [8, -80],
    [9, -85],
    [13, -88],
    [16, -95],
    [20, -105],
    [23, -106],
    [31, -113],
    [29, -112],
    [23, -110],
    [28, -115],
    [32, -117],
    [35, -121],
    [40, -124],
    [46, -124],
    [49, -125],
    [55, -131],
    [58, -136],
    [60, -142],
    [60, -147],
    [57, -154],
    [55, -162],
    [59, -158],
    [61, -165],
    [64, -165],
    [66, -168],
  ],
  // South America
  [
    [12, -72],
    [11, -64],
    [10, -61],
    [8, -60],
    [5, -53],
    [2, -50],
    [-1, -48],
    [-3, -40],
    [-5, -35],
    [-8, -35],
    [-13, -39],
    [-18, -39],
    [-23, -42],
    [-25, -48],
    [-29, -49],
    [-34, -53],
    [-35, -57],
    [-39, -58],
    [-41, -63],
    [-46, -67],
    [-50, -69],
    [-55, -68],
    [-53, -74],
    [-46, -75],
    [-38, -73],
    [-30, -71],
    [-18, -70],
    [-14, -76],
    [-6, -81],
    [-2, -80],
    [1, -79],
    [7, -77],
    [9, -76],
    [11, -74],
  ],
  // Africa
  [
    [35, -6],
    [37, 10],
    [33, 11],
    [31, 19],
    [32, 24],
    [31, 32],
    [22, 37],
    [15, 39],
    [12, 43],
    [11, 51],
    [2, 46],
    [-4, 40],
    [-10, 40],
    [-16, 41],
    [-24, 35],
    [-26, 33],
    [-34, 26],
    [-35, 20],
    [-34, 18],
    [-29, 16],
    [-22, 14],
    [-17, 12],
    [-12, 14],
    [-6, 12],
    [-1, 9],
    [4, 9],
    [4, 6],
    [6, 2],
    [5, -2],
    [4, -8],
    [7, -12],
    [11, -16],
    [15, -17],
    [21, -17],
    [26, -15],
    [28, -13],
    [31, -10],
    [34, -7],
  ],
  // Madagascar
  [
    [-12, 49],
    [-16, 50],
    [-25, 47],
    [-25, 44],
    [-17, 44],
    [-15, 47],
  ],
  // Eurasia
  [
    [36, -6],
    [37, -9],
    [43, -9],
    [43.5, -2],
    [46, -1],
    [48.5, -4.5],
    [49.5, -1],
    [51, 2],
    [53.5, 6],
    [55, 8],
    [57, 8.5],
    [56, 10.5],
    [54.5, 10.5],
    [54, 14],
    [55, 19],
    [57, 21.5],
    [59.5, 23],
    [60.5, 28],
    [60, 22],
    [63, 21],
    [65.5, 25],
    [65.5, 22],
    [63, 18.5],
    [60, 18.8],
    [58.5, 16.5],
    [56, 13],
    [58, 11.5],
    [59, 10],
    [58, 7],
    [59, 5.5],
    [62, 5],
    [64, 10],
    [67, 14],
    [69.5, 18],
    [70.7, 25],
    [70, 30],
    [69, 36],
    [67, 41],
    [66.5, 34],
    [64, 35],
    [64.5, 40],
    [66, 44],
    [68, 44],
    [68.5, 54],
    [70, 58],
    [68, 66],
    [72, 69],
    [73, 73],
    [72, 80],
    [74, 87],
    [76, 98],
    [77.5, 105],
    [74, 112],
    [73, 127],
    [72, 140],
    [71, 152],
    [70, 160],
    [69, 170],
    [66, 180],
    [62, 176],
    [60, 170],
    [59, 163],
    [56, 162],
    [51, 157],
    [56, 156],
    [59, 155],
    [62, 164],
    [59, 143],
    [54, 141],
    [48, 140],
    [43, 135],
    [40, 129],
    [35, 129],
    [35, 127],
    [37, 126],
    [39, 125],
    [39, 122],
    [40, 121],
    [37, 122],
    [35, 119],
    [32, 122],
    [30, 122],
    [25, 119],
    [22, 114],
    [21, 110],
    [20, 106],
    [17, 107],
    [13, 109],
    [10, 106],
    [9, 105],
    [11, 103],
    [13, 100],
    [8, 98],
    [3, 101],
    [1, 104],
    [4, 103],
    [7, 100],
    [14, 98],
    [16, 95],
    [20, 93],
    [22, 90],
    [21, 87],
    [16, 82],
    [13, 80],
    [8, 77],
    [10, 76],
    [16, 73],
    [21, 72],
    [22, 69],
    [25, 67],
    [25, 62],
    [26, 57],
    [24, 57],
    [22, 59],
    [17, 55],
    [13, 45],
    [17, 42],
    [22, 39],
    [28, 35],
    [30, 32.5],
    [31, 34.5],
    [33, 35],
    [36, 36],
    [36.5, 32],
    [36, 28],
    [37, 27],
    [39, 26.5],
    [40.5, 26],
    [40, 23],
    [38, 24],
    [37, 22],
    [38.5, 21],
    [40, 20],
    [42, 19],
    [44, 15],
    [45.5, 13.5],
    [44, 12.5],
    [42, 14.5],
    [40, 18.5],
    [38, 16],
    [38, 15.6],
    [40, 15.5],
    [41, 13],
    [42.5, 11],
    [44, 8.5],
    [43.3, 5.5],
    [43.5, 3.5],
    [41.5, 3],
    [40, 0],
    [38, -0.5],
    [36.7, -2],
  ],
  // Britain, Ireland, Iceland, Greenland, Japan
  GB,
  IRL,
  [
    [63.4, -20],
    [64, -14],
    [65.5, -13.5],
    [66.5, -16],
    [66, -23],
    [64.8, -24],
    [64, -22.5],
  ],
  [
    [60, -43],
    [61, -48],
    [64, -52],
    [68, -53],
    [70, -54.5],
    [75, -58],
    [77, -70],
    [78, -72],
    [80, -67],
    [82, -60],
    [83, -40],
    [82, -22],
    [80, -17],
    [76, -19],
    [72, -22],
    [70, -23],
    [68, -29],
    [66, -35],
    [65, -40],
    [61, -42],
  ],
  [
    [31, 131],
    [34, 130],
    [35, 133],
    [36, 136],
    [38, 139],
    [41, 140],
    [43, 141],
    [45, 142],
    [43, 145],
    [42, 143],
    [40, 142],
    [37, 141],
    [35, 140],
    [34, 137],
    [33, 135],
  ],
];

export function onLand(lat: number, lon: number): boolean {
  for (const ring of LANDS) {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [yi, xi] = ring[i];
      const [yj, xj] = ring[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) return true;
  }
  return false;
}

// The globe drawn: its edge, the land as a field of dots a degree and a half
// apart, the equator and the tropics.
export function globeBase(e: Earth): string {
  let s = circle(0, 0, R * 1.03, "r") + circle(0, 0, R, "land") + circle(0, 0, R, "k");
  // The land as a field of dots, a degree and a half apart.
  for (let lat = -80; lat <= 84; lat += 1.5) {
    const step = 1.5 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180; lon < 180; lon += step) {
      if (!onLand(lat, lon)) continue;
      const q = e.globe(lat, lon);
      if (q) s += circle(q[0], q[1], 42000, "dot");
    }
  }
  // The equator and the tropics, faint.
  for (const lat of [0, 23.44, -23.44]) {
    const pts = Array.from({ length: 121 }, (_, i) => e.globe(lat, -180 + i * 3)).filter((q): q is P => !!q);
    s += poly(pts, lat ? "r" : "h");
  }
  return s;
}
