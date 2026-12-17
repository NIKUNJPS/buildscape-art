/* Solar geometry for the Marvel sun study — Puppalaguda, Hyderabad (17.4° N).
   Pure maths, no three.js, so the page can label times without loading the 3D bundle.
   World axes used by the 3D scene: +x = east, -z = north, +y = up. */

export const SITE_LAT = 17.4;
/** Solar declination used for the study (≈ mid-April / late-August). */
export const SUN_DECLINATION = 10;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export type SunState = {
  /** Elevation above the horizon in degrees (negative below). */
  elevation: number;
  /** Azimuth in degrees, clockwise from north. */
  azimuth: number;
  /** Unit direction towards the sun in scene space. */
  dir: [number, number, number];
};

export function sunAt(hour: number, lat = SITE_LAT, decl = SUN_DECLINATION): SunState {
  const H = rad((hour - 12) * 15);
  const phi = rad(lat);
  const d = rad(decl);
  const sinEl = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H);
  const el = Math.asin(Math.max(-1, Math.min(1, sinEl)));
  const cosAz = (Math.sin(d) - Math.sin(el) * Math.sin(phi)) / Math.max(1e-6, Math.cos(el) * Math.cos(phi));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (Math.sin(H) > 0) az = 2 * Math.PI - az;
  const ce = Math.cos(el);
  return { elevation: deg(el), azimuth: deg(az), dir: [ce * Math.sin(az), Math.sin(el), -ce * Math.cos(az)] };
}

/** Hour of sunrise; sunset is symmetric about solar noon. */
export function sunriseHour(lat = SITE_LAT, decl = SUN_DECLINATION) {
  const cosH0 = -Math.tan(rad(lat)) * Math.tan(rad(decl));
  return 12 - deg(Math.acos(Math.max(-1, Math.min(1, cosH0)))) / 15;
}
export const SUNRISE = sunriseHour();
export const SUNSET = 24 - SUNRISE;

export function formatHour(hour: number) {
  const h = ((hour % 24) + 24) % 24;
  let hh = Math.floor(h);
  let mm = Math.round((h - hh) * 60);
  if (mm === 60) {
    mm = 0;
    hh = (hh + 1) % 24;
  }
  const ampm = hh < 12 ? "AM" : "PM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${ampm}`;
}

export function phaseOf(hour: number) {
  const el = sunAt(hour).elevation;
  const morning = hour < 12;
  if (el < -12) return "Night";
  if (el < -2) return morning ? "Dawn" : "Dusk";
  if (el < 6) return morning ? "Sunrise" : "Sunset";
  if (el < 18) return morning ? "Morning light" : "Golden hour";
  if (Math.abs(hour - 12) < 1.2) return "Solar noon";
  return morning ? "Morning" : "Afternoon";
}

/** How fast the study clock runs (hours per second): unhurried through sunrise and
    sunset, quicker across midday and the middle of the night. */
export function clockRate(hour: number) {
  const el = sunAt(hour).elevation;
  if (el < -14) return 1.6;
  if (el < 12) return 0.32;
  return 0.7;
}

/* A tiny external store for the study clock, so the 3D scene can advance time every
   frame without re-rendering React, while the time bar still shows the live hour. */
export type SunClock = {
  hour: number;
  target: number;
  playing: boolean;
  showPath: boolean;
  listeners: Set<() => void>;
  version: number;
};

export function createSunClock(hour: number, playing: boolean): SunClock {
  return { hour, target: hour, playing, showPath: true, listeners: new Set(), version: 0 };
}

export function notifySunClock(c: SunClock) {
  c.version++;
  c.listeners.forEach((l) => l());
}

export function subscribeSunClock(c: SunClock, l: () => void) {
  c.listeners.add(l);
  return () => {
    c.listeners.delete(l);
  };
}
