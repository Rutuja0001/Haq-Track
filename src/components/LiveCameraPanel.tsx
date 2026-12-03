import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';

interface LiveCameraPanelProps {
  isOpen: boolean;
  onCaptureBlob: (blob: Blob) => void;
  onClose: () => void;
  onUnavailableFallback: () => void;
}

export function LiveCameraPanel({
  isOpen,
  onCaptureBlob,
  onClose,
  onUnavailableFallback,
}: LiveCameraPanelProps) {
  const { t } = useLocale();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startStream = useCallback(
    async (mode: 'environment' | 'user') => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        onUnavailableFallback();
        return;
      }

      try {
        stopStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode },
          audio: false,
        });
        streamRef.current = stream;
        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            void videoRef.current.play().catch(() => {});
          }
        });
      } catch {
        onUnavailableFallback();
      }
    },
    [onUnavailableFallback, stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }
    void startStream(facingMode);
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSwitchCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    void startStream(next);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        stopStream();
        onClose();
        if (blob) {
          onCaptureBlob(blob);
        }
      },
      'image/jpeg',
      0.92
    );
  }

  return (
    <div className="rounded-2xl border border-slate-300 bg-slate-950 p-3 space-y-3">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full max-h-72 object-cover rounded-xl bg-slate-900"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleSwitchCamera}
          className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-white text-xs font-medium hover:bg-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.switchCameraBtn}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-medium hover:bg-slate-700"
          >
            {t.closeCameraBtn}
          </button>
          <button
            type="button"
            onClick={handleCapture}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <Camera className="w-4 h-4" />
            <span>{t.capturePhotoBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
