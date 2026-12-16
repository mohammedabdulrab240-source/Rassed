export interface ForecastPart {
  base: number;
  wk: number;
  tr: number;
  te: number;
}

export interface SeriesModelResult {
  history: number[];
  forecast: number[];
  parts: ForecastPart[];
  beta: number;
  tm: number;
}

export interface FullForecastData {
  temps: number[];
  pastOffsets: number[];
  futureOffsets: number[];
  pastDows: number[];
  futureDows: number[];
  electricity: SeriesModelResult;
  water: SeriesModelResult;
}

const FORECAST_TEMPS = [
  46, 45, 43, 40, 39, 41, 44,
  45, 46, 47, 46, 45, 44, 45,
  40, 39, 39, 40, 41, 40, 39,
  42, 43, 43, 42, 44, 43, 42, 43, 42,
];

function avg(arr: number[]): number {
  if (arr.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length;
}

function fitAndForecast(
  y: number[],
  pastTemps: number[],
  futureTemps: number[],
  pastDows: number[],
  futureDows: number[]
): SeriesModelResult {
  const N = y.length;
  const mean = avg(y);

  // Weekday factor f[d] = avg(y on weekday d) / mean
  const sums = [0, 0, 0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const d = pastDows[i];
    sums[d] += y[i];
    counts[d] += 1;
  }
  const f = [1, 1, 1, 1, 1, 1, 1];
  for (let d = 0; d < 7; d++) {
    if (counts[d] > 0 && mean > 0) {
      f[d] = sums[d] / counts[d] / mean;
    }
  }

  // Deseasonalized series
  const ds = new Array<number>(N);
  for (let i = 0; i < N; i++) {
    ds[i] = y[i] / f[pastDows[i]];
  }

  // OLS of ds on pastTemps
  const tm = avg(pastTemps);
  const dm = avg(ds);
  let num = 0;
  let den = 0;
  for (let i = 0; i < N; i++) {
    const dt = pastTemps[i] - tm;
    num += dt * (ds[i] - dm);
    den += dt * dt;
  }
  const beta = den !== 0 ? num / den : 0;

  // Temperature-adjusted level
  const adj = new Array<number>(N);
  for (let i = 0; i < N; i++) {
    adj[i] = ds[i] - beta * (pastTemps[i] - tm);
  }
  const level = avg(adj.slice(N - 7));

  // Trend: OLS slope of last 21 adj values vs index (0..20)
  const last21 = adj.slice(N - 21);
  const xm = (last21.length - 1) / 2;
  const ym = avg(last21);
  let sNum = 0;
  let sDen = 0;
  for (let k = 0; k < last21.length; k++) {
    const dx = k - xm;
    sNum += dx * (last21[k] - ym);
    sDen += dx * dx;
  }
  const slope = sDen !== 0 ? sNum / sDen : 0;

  const phi = 0.85;
  let acc = 0;
  const forecast = new Array<number>(30);
  const parts = new Array<ForecastPart>(30);

  for (let h = 1; h <= 30; h++) {
    acc += Math.pow(phi, h);
    const fd = f[futureDows[h - 1]];
    const tr = slope * acc;
    const te = beta * (futureTemps[h - 1] - tm);
    forecast[h - 1] = (level + tr + te) * fd;
    parts[h - 1] = {
      base: level,
      wk: level * (fd - 1),
      tr: tr * fd,
      te: te * fd,
    };
  }

  return {
    history: y,
    forecast,
    parts,
    beta,
    tm,
  };
}

export function buildForecastData(baseDate: Date = new Date()): FullForecastData {
  let seed = 20261216;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const dow = (offset: number): number => {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset);
    return d.getDay();
  };

  const N = 60;
  const temps = new Array<number>(90);
  for (let i = 0; i < 90; i++) {
    temps[i] = Math.round(42 + 1.6 * Math.sin(i / 6.5) + (rnd() - 0.5) * 2.4);
  }
  for (let j = 0; j < 30; j++) {
    temps[60 + j] = FORECAST_TEMPS[j];
  }

  const pastOffsets = new Array<number>(N);
  const pastDows = new Array<number>(N);
  const eHistory = new Array<number>(N);
  const wHistory = new Array<number>(N);

  for (let i = 0; i < N; i++) {
    const offset = i - 59;
    const T = temps[i];
    const d = dow(offset);
    const isWeekend = d === 5 || d === 6;

    pastOffsets[i] = offset;
    pastDows[i] = d;

    let e = 14 + 2.6 * (T - 30) + 0.12 * i;
    if (isWeekend) e *= 1.12;
    if (offset > -12) e += 5;
    e *= 1 + (rnd() - 0.5) * 0.08;
    eHistory[i] = e;

    let w = 1150 + 18 * (T - 42);
    if (isWeekend) w *= 1.15;
    w *= 1 + (rnd() - 0.5) * 0.12;
    if (offset > -10) w += 576;
    if (offset > -5) w += 144;
    wHistory[i] = w;
  }

  const futureOffsets = new Array<number>(30);
  const futureDows = new Array<number>(30);
  for (let h = 1; h <= 30; h++) {
    futureOffsets[h - 1] = h;
    futureDows[h - 1] = dow(h);
  }

  const pastTemps = temps.slice(0, 60);
  const futureTemps = temps.slice(60, 90);

  return {
    temps,
    pastOffsets,
    futureOffsets,
    pastDows,
    futureDows,
    electricity: fitAndForecast(eHistory, pastTemps, futureTemps, pastDows, futureDows),
    water: fitAndForecast(wHistory, pastTemps, futureTemps, pastDows, futureDows),
  };
}
