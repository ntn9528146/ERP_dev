"use client";

import React, { useEffect, useRef, useState } from "react";

interface CameraFileInputProps {
  label: string;
  accept?: string;
  valueName?: string;
  onSelect: (payload: { name: string; dataUrl: string; source: "file" | "camera" }) => void;
}

export default function CameraFileInput({
  label,
  accept = "*/*",
  valueName,
  onSelect,
}: CameraFileInputProps) {
  const [openCam, setOpenCam] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackRef = useRef<HTMLInputElement | null>(null);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setOpenCam(false);
  };

  useEffect(() => () => stop(), []);

  const startCam = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      fallbackRef.current?.click();
      return;
    }
    try {
      stop();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setOpenCam(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      fallbackRef.current?.click();
    }
  };

  const snap = () => {
    if (!videoRef.current) return;
    const v = videoRef.current;
    const c = document.createElement("canvas");
    c.width = v.videoWidth || 640;
    c.height = v.videoHeight || 480;
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL("image/jpeg", 0.85);
    onSelect({ name: `camera-${Date.now()}.jpg`, dataUrl, source: "camera" });
    stop();
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () =>
      onSelect({ name: f.name, dataUrl: String(reader.result || ""), source: "file" });
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs">
      <div className="font-medium text-slate-200">{label}</div>
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded bg-blue-600 hover:bg-blue-500 px-2.5 py-1 text-[11px] font-semibold text-white">
          Choose File
          <input type="file" accept={accept} onChange={onFile} className="hidden" />
        </label>
        <button
          type="button"
          onClick={() => void startCam()}
          className="rounded border border-cyan-500/40 bg-cyan-950/70 hover:bg-cyan-900 px-2.5 py-1 text-[11px] font-semibold text-cyan-200"
        >
          Camera
        </button>
        <input
          ref={fallbackRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onFile}
          className="hidden"
        />
      </div>
      <div className="truncate text-[11px] text-slate-400">{valueName || "No file chosen"}</div>
      {openCam && (
        <div className="space-y-2 rounded border border-cyan-500/40 bg-black p-2">
          <video ref={videoRef} autoPlay playsInline className="max-h-44 w-full rounded object-cover" />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={stop}
              className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300"
            >
              Close
            </button>
            <button
              type="button"
              onClick={snap}
              className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              Capture
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
