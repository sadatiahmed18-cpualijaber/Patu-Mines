import React, {useEffect, useState} from 'react';
import {Compass, LocateFixed, RotateCcw} from 'lucide-react';
import {calculateQiblaInfo, NAGONGERA_COORDS} from '../utils/islamicMath';

export const QiblaCompassView: React.FC = () => {
  const [coords, setCoords] = useState<{lat: number; lng: number; label: string}>({
    lat: NAGONGERA_COORDS.latitude,
    lng: NAGONGERA_COORDS.longitude,
    label: NAGONGERA_COORDS.label,
  });
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [geoStatus, setGeoStatus] = useState<string>('');

  const qibla = calculateQiblaInfo(coords.lat, coords.lng);

  useEffect(() => {
    if (!sensorActive) return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEvent & {webkitCompassHeading?: number};
      if (typeof ev.webkitCompassHeading === 'number') {
        setDeviceHeading(Math.round(ev.webkitCompassHeading));
      } else if (typeof ev.alpha === 'number') {
        setDeviceHeading(Math.round((360 - ev.alpha) % 360));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [sensorActive]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is unavailable in this browser. Using Nagongera Campus coordinates.');
      return;
    }
    setGeoStatus('Acquiring coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          label: 'Your Current GPS Position',
        });
        setGeoStatus('Coordinates updated from device GPS.');
      },
      () => {
        setGeoStatus('Location permission declined. Remaining on Nagongera Campus coordinates.');
      }
    );
  };

  const handleResetNagongera = () => {
    setCoords({
      lat: NAGONGERA_COORDS.latitude,
      lng: NAGONGERA_COORDS.longitude,
      label: NAGONGERA_COORDS.label,
    });
    setDeviceHeading(0);
    setGeoStatus('Reset to Nagongera Campus Mosque coordinates.');
  };

  const handleToggleSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      return;
    }
    const DeviceOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DeviceOrient && typeof DeviceOrient.requestPermission === 'function') {
      try {
        const res = await DeviceOrient.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        } else {
          setGeoStatus('Compass sensor permission denied; use manual heading calibration slider.');
        }
      } catch {
        setGeoStatus('Compass sensor not supported on this device; use manual calibration slider.');
      }
    } else {
      setSensorActive(true);
    }
  };

  const relativeQiblaAngle = (qibla.bearingDegrees - deviceHeading + 360) % 360;
  const isAligned = relativeQiblaAngle <= 5 || relativeQiblaAngle >= 355;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Qibla Direction Compass
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            True great-circle bearing to the Holy Kaaba in Makkah calibrated for Busitema University
            Nagongera Campus.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <LocateFixed className="w-4 h-4" />
            Use My GPS Location
          </button>
          <button
            type="button"
            onClick={handleResetNagongera}
            className="px-4 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-700 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Nagongera Default
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Precision SVG Compass Rose */}
        <div className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-8 flex flex-col items-center">
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            <svg viewBox="0 0 320 320" className="w-full h-full">
              {/* Outer graduated dial */}
              <circle
                cx="160"
                cy="160"
                r="146"
                fill="none"
                stroke="currentColor"
                className="text-stone-200 dark:text-zinc-800"
                strokeWidth="2"
              />
              <circle
                cx="160"
                cy="160"
                r="122"
                fill="none"
                stroke="currentColor"
                className="text-stone-200 dark:text-zinc-800"
                strokeWidth="1"
              />

              {/* Rotating compass card based on device heading */}
              <g transform={`rotate(${-deviceHeading} 160 160)`}>
                {Array.from({length: 36}).map((_, i) => {
                  const angle = i * 10;
                  const major = i % 9 === 0;
                  return (
                    <line
                      key={angle}
                      x1="160"
                      y1={major ? '16' : '22'}
                      x2="160"
                      y2="28"
                      stroke="currentColor"
                      className={
                        major
                          ? 'text-stone-700 dark:text-zinc-300'
                          : 'text-stone-300 dark:text-zinc-700'
                      }
                      strokeWidth={major ? '2' : '1'}
                      transform={`rotate(${angle} 160 160)`}
                    />
                  );
                })}

                <text
                  x="160"
                  y="46"
                  textAnchor="middle"
                  className="fill-stone-900 dark:fill-white text-xs font-bold"
                >
                  N
                </text>
                <text
                  x="274"
                  y="164"
                  textAnchor="middle"
                  className="fill-stone-500 dark:fill-zinc-400 text-xs font-semibold"
                >
                  E
                </text>
                <text
                  x="160"
                  y="282"
                  textAnchor="middle"
                  className="fill-stone-500 dark:fill-zinc-400 text-xs font-semibold"
                >
                  S
                </text>
                <text
                  x="46"
                  y="164"
                  textAnchor="middle"
                  className="fill-stone-500 dark:fill-zinc-400 text-xs font-semibold"
                >
                  W
                </text>

                {/* Qibla Bearing Vector */}
                <g transform={`rotate(${qibla.bearingDegrees} 160 160)`}>
                  <line
                    x1="160"
                    y1="160"
                    x2="160"
                    y2="48"
                    stroke="#14532D"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <polygon points="160,34 151,54 169,54" fill="#14532D" />
                  {/* Kaaba icon marker */}
                  <rect x="152" y="16" width="16" height="16" rx="2" fill="#18181B" stroke="#D97706" strokeWidth="1.5" />
                </g>
              </g>

              {/* Center pivot */}
              <circle cx="160" cy="160" r="8" fill="#14532D" />
              <circle cx="160" cy="160" r="3" fill="#FFFFFF" />
            </svg>
          </div>

          <div className="mt-6 text-center space-y-1">
            <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              {isAligned
                ? 'Facing Qibla Direction (Aligned within ±5°)'
                : `Turn ${Math.round(relativeQiblaAngle)}° clockwise from your current heading`}
            </p>
            <p className="font-mono-tabular text-3xl font-semibold text-[#14532D] dark:text-emerald-400">
              {qibla.bearingDegrees}° {qibla.cardinal}
            </p>
          </div>
        </div>

        {/* Telemetry & Calibration Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
              Campus Bearing Summary
            </h2>
            <dl className="divide-y divide-stone-200 dark:divide-zinc-800 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-zinc-400">Active Location</dt>
                <dd className="font-medium text-stone-900 dark:text-white text-right">
                  {coords.label}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-zinc-400">Coordinates</dt>
                <dd className="font-mono-tabular text-stone-900 dark:text-white">
                  {coords.lat.toFixed(4)}° N, {coords.lng.toFixed(4)}° E
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-zinc-400">True Qibla Azimuth</dt>
                <dd className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
                  {qibla.bearingDegrees}° ({qibla.cardinal})
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-zinc-400">Distance to Makkah</dt>
                <dd className="font-mono-tabular text-stone-900 dark:text-white">
                  {qibla.distanceKm.toLocaleString()} km
                </dd>
              </div>
            </dl>
            {geoStatus && (
              <p className="text-xs text-stone-600 dark:text-zinc-300 pt-2">{geoStatus}</p>
            )}
          </div>

          <div className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
                Heading Calibration
              </h2>
              <button
                type="button"
                onClick={handleToggleSensor}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  sensorActive
                    ? 'bg-[#14532D] text-white'
                    : 'border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                {sensorActive ? 'Live Sensor On' : 'Enable Compass Sensor'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-stone-500 dark:text-zinc-400 mb-2">
                <span>Manual Device Heading (Desktop Test)</span>
                <span className="font-mono-tabular">{deviceHeading}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={deviceHeading}
                onChange={(e) => {
                  setSensorActive(false);
                  setDeviceHeading(Number(e.target.value));
                }}
                aria-label="Manual device heading in degrees"
                className="w-full accent-[#14532D]"
              />
            </div>

            <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
              At Busitema University Nagongera Campus, facing North-Northeast (~16.4° clockwise from
              true North) aligns directly with the Kaaba.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
