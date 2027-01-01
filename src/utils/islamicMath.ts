// Astronomical prayer times, Qibla bearing, and Hijri calendar utilities
// Calibrated for Busitema University Nagongera Campus, Tororo District, Uganda

export const NAGONGERA_COORDS = {
  latitude: 0.7667,
  longitude: 34.0333,
  timezoneOffsetHours: 3, // EAT (UTC+3)
  label: 'Nagongera Campus, Tororo, Uganda',
};

export const KAABA_COORDS = {
  latitude: 21.422487,
  longitude: 39.826206,
};

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function fixAngle(angle: number): number {
  let a = angle - 360 * Math.floor(angle / 360);
  if (a < 0) a += 360;
  return a;
}

function fixHour(hour: number): number {
  let h = hour - 24 * Math.floor(hour / 24);
  if (h < 0) h += 24;
  return h;
}

export function calculateQiblaInfo(lat: number, lng: number): {
  bearingDegrees: number;
  cardinal: string;
  distanceKm: number;
} {
  const phiK = toRad(KAABA_COORDS.latitude);
  const lambdaK = toRad(KAABA_COORDS.longitude);
  const phi = toRad(lat);
  const lambda = toRad(lng);

  const dLambda = lambdaK - lambda;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(dLambda);
  const bearing = fixAngle(toDeg(Math.atan2(y, x)));

  const cardinals = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const cardinal = cardinals[Math.round(bearing / 22.5) % 16];

  // Haversine distance in km
  const R = 6371;
  const dPhi = phiK - phi;
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi) * Math.cos(phiK) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return {
    bearingDegrees: Number(bearing.toFixed(1)),
    cardinal,
    distanceKm,
  };
}

export interface PrayerTimeEntry {
  name: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  time24: string;
  minutesFromMidnight: number;
}

function formatMinutesTo24(decimalHours: number): {time24: string; minutesFromMidnight: number} {
  const hNorm = fixHour(decimalHours + 0.5 / 60);
  const hours = Math.floor(hNorm);
  const minutes = Math.floor((hNorm - hours) * 60);
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return {
    time24: `${hh}:${mm}`,
    minutesFromMidnight: hours * 60 + minutes,
  };
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

export function calculatePrayerTimes(
  date: Date = new Date(),
  lat: number = NAGONGERA_COORDS.latitude,
  lng: number = NAGONGERA_COORDS.longitude,
  tzHours: number = NAGONGERA_COORDS.timezoneOffsetHours
): PrayerTimeEntry[] {
  const jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const D = jd - 2451545.0;

  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g)));

  const e = 23.439 - 0.00000036 * D;
  const RA = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));

  const midDay = fixHour(12 - eqt);

  const sunAngleTime = (angle: number, ccw: boolean): number => {
    const cosVal =
      (-Math.sin(toRad(angle)) - Math.sin(toRad(decl)) * Math.sin(toRad(lat))) /
      (Math.cos(toRad(decl)) * Math.cos(toRad(lat)));
    const clamped = Math.max(-1, Math.min(1, cosVal));
    const t = toDeg(Math.acos(clamped)) / 15;
    return midDay + (ccw ? -t : t);
  };

  const asrTime = (factor: number): number => {
    const angle = -toDeg(Math.atan(1 / (factor + Math.tan(Math.abs(toRad(lat - decl))))));
    return sunAngleTime(angle, false);
  };

  // Muslim World League (Fajr 18 deg, Isha 17 deg), Shafi'i Asr (factor 1)
  const shift = tzHours - lng / 15;

  const fajrH = sunAngleTime(18, true) + shift;
  const sunriseH = sunAngleTime(0.833, true) + shift;
  const dhuhrH = midDay + 2 / 60 + shift;
  const asrH = asrTime(1) + shift;
  const maghribH = sunAngleTime(0.833, false) + shift;
  const ishaH = sunAngleTime(17, false) + shift;

  return [
    {name: 'Fajr', ...formatMinutesTo24(fajrH)},
    {name: 'Sunrise', ...formatMinutesTo24(sunriseH)},
    {name: 'Dhuhr', ...formatMinutesTo24(dhuhrH)},
    {name: 'Asr', ...formatMinutesTo24(asrH)},
    {name: 'Maghrib', ...formatMinutesTo24(maghribH)},
    {name: 'Isha', ...formatMinutesTo24(ishaH)},
  ];
}

export function getNextPrayer(prayers: PrayerTimeEntry[], now: Date = new Date()): {
  next: PrayerTimeEntry;
  remainingLabel: string;
} {
  // Compute current Uganda EAT minutes
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const eatMinutes = (utcMinutes + NAGONGERA_COORDS.timezoneOffsetHours * 60) % (24 * 60);

  const mainPrayers = prayers.filter((p) => p.name !== 'Sunrise');
  const upcoming = mainPrayers.find((p) => p.minutesFromMidnight > eatMinutes);

  if (upcoming) {
    const diff = upcoming.minutesFromMidnight - eatMinutes;
    const hrs = Math.floor(diff / 60);
    const mins = diff % 60;
    return {
      next: upcoming,
      remainingLabel: hrs > 0 ? `in ${hrs}h ${mins}m` : `in ${mins}m`,
    };
  }

  const fajr = mainPrayers[0];
  const diff = 24 * 60 - eatMinutes + fajr.minutesFromMidnight;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  return {
    next: fajr,
    remainingLabel: `in ${hrs}h ${mins}m`,
  };
}

export interface HijriDateParts {
  day: number;
  month: number;
  monthName: string;
  year: number;
  formatted: string;
}

const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
];

export function getHijriDateParts(date: Date): HijriDateParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      timeZone: 'Africa/Kampala',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    const yearStr = parts.find((p) => p.type === 'year')?.value ?? '1448';
    const year = Number(yearStr.replace(/[^\d]/g, '')) || 1448;
    const monthName = HIJRI_MONTHS[(month - 1 + 12) % 12];
    return {
      day,
      month,
      monthName,
      year,
      formatted: `${day} ${monthName} ${year} AH`,
    };
  } catch {
    // Fallback algorithmic conversion (Kuwaiti algorithm)
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const y = date.getFullYear();
    const jd = julianDay(y, m, d) + 0.5;
    let l = Math.floor(jd - 1948440 + 10632);
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j =
      Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
      Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l =
      l -
      Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
      Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
      29;
    const hMonth = Math.floor((24 * l) / 709);
    const hDay = l - Math.floor((709 * hMonth) / 24);
    const hYear = 30 * n + j - 30;
    const monthName = HIJRI_MONTHS[(hMonth - 1 + 12) % 12];
    return {
      day: hDay,
      month: hMonth,
      monthName,
      year: hYear,
      formatted: `${hDay} ${monthName} ${hYear} AH`,
    };
  }
}

export interface IslamicMilestone {
  hijriMonth: number;
  hijriDay: number;
  title: string;
  significance: string;
}

export const ISLAMIC_ANNUAL_MILESTONES: IslamicMilestone[] = [
  {hijriMonth: 1, hijriDay: 1, title: 'Islamic New Year (1 Muharram)', significance: 'Beginning of the Hijri calendar year.'},
  {hijriMonth: 1, hijriDay: 10, title: 'Day of Ashura', significance: 'Recommended voluntary fast commemorating Musa (AS).'},
  {hijriMonth: 3, hijriDay: 12, title: "Rabi' al-Awwal Reflection", significance: 'Seerah & Sunnah study week on campus.'},
  {hijriMonth: 7, hijriDay: 27, title: "Isra' & Mi'raj", significance: 'Commemoration of the Night Journey and prescription of Salah.'},
  {hijriMonth: 8, hijriDay: 15, title: "Mid-Sha'ban Preparation", significance: 'Campus spiritual readiness ahead of Ramadan.'},
  {hijriMonth: 9, hijriDay: 1, title: 'First Day of Ramadan', significance: 'Commencement of obligatory fasting & nightly Tarawih.'},
  {hijriMonth: 9, hijriDay: 27, title: 'Last Ten Nights / Laylatul Qadr Search', significance: 'Intensive Qiyamul Layl at Nagongera Campus Mosque.'},
  {hijriMonth: 10, hijriDay: 1, title: 'Eid al-Fitr', significance: 'Festival marking the completion of Ramadan.'},
  {hijriMonth: 12, hijriDay: 9, title: 'Day of Arafah', significance: 'Recommended fast for non-pilgrims; pinnacle of Hajj.'},
  {hijriMonth: 12, hijriDay: 10, title: 'Eid al-Adha', significance: 'Festival of Sacrifice and campus Qurbani sharing.'},
];
