"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CampusGeoConfig,
  calculateDistanceMeters,
  loadCampusGeoConfig,
  saveCampusGeoConfig,
} from "@/lib/attendanceStore";

interface Props {
  schoolId: string;
  actorName: string;
  actorId: string;
  canEditConfig: boolean;
  onClose: () => void;
  onVerifiedMark: (payload: { distanceMeters: number; selfieDataUrl: string }) => void;
}

export default function SelfAttendanceGeoModal({
  schoolId,
  actorName,
  actorId,
  canEditConfig,
  onClose,
  onVerifiedMark,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [geoConfig, setGeoConfig] = useState<CampusGeoConfig>(() => loadCampusGeoConfig(schoolId));
  const [showConfig, setShowConfig] = useState(false);

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [locError, setLocError] = useState("");
  const [camError, setCamError] = useState("");
  const [selfieUrl, setSelfieUrl] = useState("");
  const [checkingLoc, setCheckingLoc] = useState(false);

    const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startCamera = async () => {
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCamError("Camera permission required for self-attendance.");
    }
  };

  const checkLocation = (cfg: CampusGeoConfig = geoConfig) => {
    setLocError("");
    setCheckingLoc(true);
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported in this browser.");
      setCheckingLoc(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        const dist = calculateDistanceMeters(lat, lng, cfg.latitude, cfg.longitude);
        setDistance(dist);
        setCheckingLoc(false);
      },
      () => {
        setLocError("Location permission denied. Please allow GPS to verify 500m school radius.");
        setCheckingLoc(false);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  useEffect(() => {
    const cfg = loadCampusGeoConfig(schoolId);
    setGeoConfig(cfg);
    startCamera();
    checkLocation(cfg);
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId]);

  const captureSelfie = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth || 320;
    c.height = v.videoHeight || 240;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    setSelfieUrl(c.toDataURL("image/jpeg", 0.6));
    stopCamera();
  };

  const insideZone = distance !== null && distance <= geoConfig.radiusMeters;

  const handleSaveConfig = () => {
    saveCampusGeoConfig(geoConfig);
    setShowConfig(false);
    checkLocation(geoConfig);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0B1120] p-5 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-cyan-300">
              Self Attendance Verification (Camera + {geoConfig.radiusMeters}m GPS)
            </h3>
            <p className="text-xs text-slate-400">
              {actorName} ({actorId}) • Campus: {schoolId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {canEditConfig && (
              <button
                type="button"
                onClick={() => setShowConfig((v) => !v)}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-cyan-300 hover:border-cyan-500"
              >
                {showConfig ? "Hide Geo Setup" : "School Geo Setup"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="rounded px-2 py-1 text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        {showConfig && canEditConfig && (
          <div className="rounded-xl border border-cyan-800/60 bg-slate-950/70 p-3 space-y-2 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-slate-400">School Latitude</span>
                <input
                  type="number"
                  step="any"
                  value={geoConfig.latitude}
                  onChange={(e) => setGeoConfig({ ...geoConfig, latitude: Number(e.target.value) })}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">School Longitude</span>
                <input
                  type="number"
                  step="any"
                  value={geoConfig.longitude}
                  onChange={(e) => setGeoConfig({ ...geoConfig, longitude: Number(e.target.value) })}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Attendance Radius (m)</span>
                <input
                  type="number"
                  value={geoConfig.radiusMeters}
                  onChange={(e) => setGeoConfig({ ...geoConfig, radiusMeters: Number(e.target.value) })}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-slate-400">School Address</span>
              <input
                type="text"
                value={geoConfig.address}
                onChange={(e) => setGeoConfig({ ...geoConfig, address: e.target.value })}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
              />
            </label>
            <div className="flex justify-end gap-2">
              {userCoords && (
                <button
                  type="button"
                  onClick={() =>
                    setGeoConfig({
                      ...geoConfig,
                      latitude: userCoords.lat,
                      longitude: userCoords.lng,
                    })
                  }
                  className="rounded bg-slate-800 px-2.5 py-1 text-cyan-300 hover:bg-slate-700"
                >
                  Use My Current GPS
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveConfig}
                className="rounded bg-cyan-600 px-3 py-1 font-semibold text-white hover:bg-cyan-500"
              >
                Save Campus Radius
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
          <div>
            <div className="font-semibold text-white">
              {checkingLoc
                ? "Checking GPS location..."
                : distance !== null
                ? `Distance from school: ${distance >= 1000 ? `${(distance / 1000).toFixed(2)} km` : `${distance} m`}`
                : "Location not detected yet"}
            </div>
            {locError && <div className="text-rose-400 mt-0.5">{locError}</div>}
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 font-bold ${
                insideZone
                  ? "border-emerald-500 bg-emerald-600/20 text-emerald-300"
                  : "border-rose-500 bg-rose-600/20 text-rose-300"
              }`}
            >
              {insideZone ? "Inside Zone" : "Outside Zone"}
            </span>
            <button
              type="button"
              onClick={() => checkLocation()}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 hover:border-cyan-500"
            >
              Refresh GPS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-black p-2 text-center space-y-2">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-44 w-full rounded-lg object-cover bg-slate-950"
            />
            <canvas ref={canvasRef} className="hidden" />
            {camError && <p className="text-xs text-rose-400">{camError}</p>}
            <button
              type="button"
              onClick={captureSelfie}
              className="w-full rounded-lg bg-cyan-600 py-1.5 text-xs font-bold text-white hover:bg-cyan-500"
            >
              Capture Live Selfie
            </button>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2 flex flex-col items-center justify-center">
            {selfieUrl ? (
              <img src={selfieUrl} alt="Captured selfie" className="h-44 w-full rounded-lg object-cover" />
            ) : (
              <p className="text-xs text-slate-500 px-4 text-center">
                Selfie preview will appear here. Both live selfie and Inside Zone GPS ({geoConfig.radiusMeters}m) are required.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-800 pt-3 text-xs">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="rounded-lg bg-slate-800 px-4 py-2 text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!insideZone || !selfieUrl}
            onClick={() => {
              if (distance === null || !insideZone || !selfieUrl) return;
              stopCamera();
              stopCamera();
              onVerifiedMark({ distanceMeters: distance, selfieDataUrl: selfieUrl });
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Verify & Mark Present
          </button>
        </div>
      </div>
    </div>
  );
}
