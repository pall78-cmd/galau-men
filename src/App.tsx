import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Pause, Play, RotateCcw, Share2, X } from 'lucide-react';
import introSnowyWindow from './assets/images/intro_snowy_window_1796998304450.jpg';
import { SynthBackingEngine } from './audio/synthEngine';
import { ReffStage } from './components/ReffStage';
import {
  REFF_CUES,
  REFF_DURATION,
  ROUTE_POINTS,
  SONG_METADATA,
} from './data/songData';
import { clamp, computeReffSnapshot, formatTime } from './utils/navigationMath';
import { UI_SCENE_WINDOWS } from './utils/uiLirikEngine';

const TARGET_AUDIO_GAIN = 0.85;
const OUTRO_FADE_SEC = 1.5;
const MP4_URL = '/merry-christmas-please-dont-call.mp4';
const MP4_FILENAME = 'Bleachers-Merry-Christmas-Please-Dont-Call-UI-Edit.mp4';

declare global {
  interface Window {
    setTime?: (seconds: number) => void;
    __setRenderTime?: (seconds: number) => void;
  }
}

export default function App() {
  const { autostart, initialRenderMode, initialRenderTime } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { autostart: false, initialRenderMode: false, initialRenderTime: 0 };
    }
    const params = new URLSearchParams(window.location.search);
    const renderFlag = params.get('render') === '1';
    const rawT = params.get('t');
    const parsedT =
      rawT !== null ? clamp(Number(rawT) || 0, 0, REFF_DURATION) : 0;
    return {
      autostart: params.get('autostart') === '1',
      initialRenderMode: renderFlag,
      initialRenderTime: parsedT,
    };
  }, []);

  const [clipTime, setClipTime] = useState(initialRenderTime);
  const [isPlaying, setIsPlaying] = useState(autostart && !initialRenderMode);
  const [hasStarted, setHasStarted] = useState(autostart || initialRenderMode);
  const [mediaReady, setMediaReady] = useState(false);
  const [downloadState, setDownloadState] = useState<
    'idle' | 'fetching' | 'ready' | 'error'
  >('idle');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [mp4File, setMp4File] = useState<File | null>(null);
  const [exportSheetOpen, setExportSheetOpen] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const synthRef = useRef<SynthBackingEngine | null>(null);
  const usingSynthFallbackRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const mediaAnchorRef = useRef<{ mediaTime: number; perfTime: number } | null>(
    null
  );
  const outroScheduledRef = useRef(false);
  const clipTimeRef = useRef(initialRenderTime);
  clipTimeRef.current = clipTime;

  useEffect(() => {
    const setRenderTime = (seconds: number) => {
      setHasStarted(true);
      setIsPlaying(false);
      setClipTime(clamp(seconds, 0, REFF_DURATION));
    };
    window.setTime = setRenderTime;
    window.__setRenderTime = setRenderTime;
    return () => {
      delete window.setTime;
      delete window.__setRenderTime;
    };
  }, []);

  const snapshot = useMemo(
    () => computeReffSnapshot(REFF_CUES, ROUTE_POINTS, clipTime),
    [clipTime]
  );

  const activeUiScene = useMemo(
    () =>
      UI_SCENE_WINDOWS.find((w) => clipTime >= w.start && clipTime <= w.end) ??
      UI_SCENE_WINDOWS[0],
    [clipTime]
  );

  const isFinished = clipTime >= REFF_DURATION - 0.05;

  const ensureAudioPipeline = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.value = TARGET_AUDIO_GAIN;
      gain.connect(ctx.destination);
      gainRef.current = gain;

      if (audioRef.current) {
        try {
          const src = ctx.createMediaElementSource(audioRef.current);
          src.connect(gain);
        } catch {
          // Safe fallback to element volume if already attached
        }
      }
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.updateIntensity(snapshot.activeCue.intensity);
    }
  }, [snapshot.activeCue.intensity]);

  useEffect(() => {
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Unified single-source MP3 master clock (0.00s .. 67.00s)
  useEffect(() => {
    if (initialRenderMode) return;
    if (!isPlaying) {
      lastTickRef.current = null;
      mediaAnchorRef.current = null;
      outroScheduledRef.current = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      synthRef.current?.stop();
      return;
    }

    ensureAudioPipeline();
    const el = audioRef.current;
    outroScheduledRef.current = false;
    mediaAnchorRef.current = null;

    if (el && !usingSynthFallbackRef.current) {
      const resumeAt = clipTimeRef.current;
      if (Math.abs(el.currentTime - resumeAt) > 0.08) {
        el.currentTime = clamp(resumeAt, 0, REFF_DURATION);
      }
      el.muted = false;
      el.volume = gainRef.current ? 1 : TARGET_AUDIO_GAIN;

      if (gainRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.setValueAtTime(
          resumeAt < 0.08 ? 0.05 : TARGET_AUDIO_GAIN,
          now
        );
        if (resumeAt < 0.08) {
          gainRef.current.gain.linearRampToValueAtTime(
            TARGET_AUDIO_GAIN,
            now + 0.08
          );
        }
      }

      void el.play().catch(() => {
        usingSynthFallbackRef.current = true;
        if (!synthRef.current) {
          synthRef.current = new SynthBackingEngine();
        }
        synthRef.current.updateIntensity(snapshot.activeCue.intensity);
        synthRef.current.start();
      });
    } else {
      if (!synthRef.current) {
        synthRef.current = new SynthBackingEngine();
      }
      synthRef.current.updateIntensity(snapshot.activeCue.intensity);
      synthRef.current.start();
    }

    const tick = (now: number) => {
      const deltaSec =
        lastTickRef.current !== null ? (now - lastTickRef.current) / 1000 : 0;
      lastTickRef.current = now;

      const media = audioRef.current;
      const ctx = audioCtxRef.current;
      const gain = gainRef.current;

      if (!usingSynthFallbackRef.current && media) {
        if (!media.paused && !media.ended && media.readyState >= 2) {
          const rawTime = media.currentTime;
          if (
            !mediaAnchorRef.current ||
            Math.abs(rawTime - mediaAnchorRef.current.mediaTime) > 0.001
          ) {
            mediaAnchorRef.current = { mediaTime: rawTime, perfTime: now };
          }
          const subFrameOffset = clamp(
            (now - mediaAnchorRef.current.perfTime) / 1000,
            0,
            0.018
          );
          const syncedTime = clamp(
            mediaAnchorRef.current.mediaTime + subFrameOffset,
            0,
            REFF_DURATION + 0.02
          );

          if (
            syncedTime >= REFF_DURATION - OUTRO_FADE_SEC &&
            !outroScheduledRef.current
          ) {
            outroScheduledRef.current = true;
            if (ctx && gain) {
              const remainOutro = Math.max(0.05, REFF_DURATION - syncedTime);
              gain.gain.cancelScheduledValues(ctx.currentTime);
              gain.gain.setValueAtTime(TARGET_AUDIO_GAIN, ctx.currentTime);
              gain.gain.linearRampToValueAtTime(0, ctx.currentTime + remainOutro);
            }
          }

          if (!ctx || !gain) {
            const outroFade =
              syncedTime >= REFF_DURATION - OUTRO_FADE_SEC
                ? clamp((REFF_DURATION - syncedTime) / OUTRO_FADE_SEC, 0, 1)
                : 1;
            media.volume = TARGET_AUDIO_GAIN * outroFade;
          }

          if (syncedTime >= REFF_DURATION) {
            media.pause();
            setClipTime(REFF_DURATION);
            setIsPlaying(false);
            return;
          }

          setClipTime(clamp(syncedTime, 0, REFF_DURATION));
        }
      } else {
        setClipTime((prev) => {
          const next = prev + deltaSec;
          if (next >= REFF_DURATION) {
            setIsPlaying(false);
            return REFF_DURATION;
          }
          return next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [initialRenderMode, isPlaying, ensureAudioPipeline]);

  const handleSingleButtonClick = useCallback(() => {
    setHasStarted(true);
    usingSynthFallbackRef.current = false;
    ensureAudioPipeline();

    if (isFinished) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.volume = gainRef.current ? 1 : TARGET_AUDIO_GAIN;
      }
      setClipTime(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [isFinished, ensureAudioPipeline]);

  const triggerBlobAnchorDownload = useCallback((url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = MP4_FILENAME;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 250);
  }, []);

  const handleDownloadMp4 = useCallback(async () => {
    if (downloadState === 'fetching') return;
    if (blobUrl) {
      setExportSheetOpen(true);
      triggerBlobAnchorDownload(blobUrl);
      return;
    }

    setDownloadState('fetching');
    setDownloadProgress(0);
    setDownloadError(null);

    try {
      const res = await fetch(MP4_URL, { credentials: 'same-origin' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const ctype = res.headers.get('content-type') || '';
      if (ctype.includes('text/html')) {
        throw new Error('Server returned HTML instead of MP4');
      }

      const contentLen = Number(res.headers.get('content-length') || 0);
      let blob: Blob;

      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            if (contentLen > 0) {
              setDownloadProgress(
                Math.min(99, Math.round((received / contentLen) * 100))
              );
            }
          }
        }
        const totalBytes = chunks.reduce((acc, c) => acc + c.byteLength, 0);
        const merged = new Uint8Array(totalBytes);
        let offset = 0;
        for (const chunk of chunks) {
          merged.set(chunk, offset);
          offset += chunk.byteLength;
        }
        blob = new Blob([merged], { type: 'video/mp4' });
      } else {
        const buf = await res.arrayBuffer();
        blob = new Blob([buf], { type: 'video/mp4' });
      }

      const nextUrl = URL.createObjectURL(blob);
      const nextFile = new File([blob], MP4_FILENAME, { type: 'video/mp4' });
      setBlobUrl(nextUrl);
      setMp4File(nextFile);
      setDownloadProgress(100);
      setDownloadState('ready');
      setExportSheetOpen(true);
      triggerBlobAnchorDownload(nextUrl);
    } catch (err) {
      setDownloadState('error');
      setDownloadError(
        err instanceof Error ? err.message : 'Gagal menyiapkan file MP4'
      );
    }
  }, [blobUrl, downloadState, triggerBlobAnchorDownload]);

  const handleAndroidShareFile = useCallback(async () => {
    if (!mp4File || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({
        files: [mp4File],
        title: SONG_METADATA.title,
      });
    } catch {
      // User cancelled share sheet or browser rejected file share
    }
  }, [mp4File]);

  const canShareFile = useMemo(() => {
    if (!mp4File || typeof navigator === 'undefined') return false;
    try {
      return (
        typeof navigator.share === 'function' &&
        (typeof navigator.canShare !== 'function' ||
          navigator.canShare({ files: [mp4File] }))
      );
    } catch {
      return false;
    }
  }, [mp4File]);

  const buttonLabel = isPlaying
    ? 'Pause'
    : isFinished
      ? 'Replay'
      : hasStarted
        ? 'Resume'
        : 'Play';

  if (initialRenderMode) {
    return (
      <main
        className="w-[1080px] h-[1080px] overflow-hidden bg-[#07080d]"
        data-app-state="render"
        data-active-scene={activeUiScene.id}
        data-clip-time={clipTime.toFixed(3)}
      >
        <ReffStage snapshot={snapshot} isPlaying={false} renderMode />
      </main>
    );
  }

  return (
    <main
      className="relative w-screen h-screen bg-[#07080d] flex flex-col items-center justify-center gap-5 px-4 py-5 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 68% 72% at 50% 48%, rgba(17, 21, 32, 0.72) 0%, #07080d 72%)',
      }}
      data-app-state={isPlaying ? 'playing' : isFinished ? 'finished' : 'ready'}
      data-active-scene={activeUiScene.id}
      data-audio-ready={mediaReady ? 'true' : 'false'}
      data-clip-time={clipTime.toFixed(2)}
    >
      {/* Unified Official Bleachers MP3 Master Track */}
      <audio
        ref={audioRef}
        src={SONG_METADATA.audioUrl}
        preload="auto"
        onLoadedMetadata={() => setMediaReady(true)}
        onCanPlay={() => setMediaReady(true)}
        onSeeked={() => {
          mediaAnchorRef.current = null;
          if (audioRef.current) {
            setClipTime(clamp(audioRef.current.currentTime, 0, REFF_DURATION));
          }
        }}
        onError={() => {
          usingSynthFallbackRef.current = true;
        }}
      />

      {/* Centered 1:1 (1080x1080 Proportional) Square Stage */}
      <div className="relative w-full max-w-[min(92vw,74vh)] sm:max-w-[min(78vh,680px)] aspect-square overflow-hidden rounded-[12px] bg-[#07080d] border border-[#232b3a]">
        {hasStarted ? (
          <ReffStage snapshot={snapshot} isPlaying={isPlaying} />
        ) : (
          <div className="relative w-full h-full">
            <img
              src={introSnowyWindow}
              alt="Condensation on a winter window looking out toward a distant amber streetlamp"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-[68%_50%] scale-105"
              style={{ filter: 'brightness(0.84) contrast(1.06) saturate(0.95)' }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(180deg, rgba(7, 8, 13, 0.42) 0%, rgba(7, 8, 13, 0.24) 38%, rgba(7, 8, 13, 0.9) 82%, #07080d 100%)',
              }}
            />
            <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end p-8 sm:p-11">
              <div className="animate__animated animate__fadeInUp ui-beat-pop border-b border-[#f4efe6]/15 pb-5">
                <h1
                  className="font-editorial text-[34px] sm:text-[44px] font-medium tracking-[-0.025em] text-[#f4efe6] leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  {SONG_METADATA.title}
                </h1>
                <p className="mt-3 text-sm font-normal tracking-[0.01em] text-[#b7c2d4]/85 tabular-nums">
                  {SONG_METADATA.artist} · {formatTime(REFF_DURATION)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Single Control Button + MP4 Download Action Below 1:1 Stage */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={handleSingleButtonClick}
          aria-label={buttonLabel}
          className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f4efe6] ${
            !hasStarted
              ? 'h-11 px-8 bg-[#f4efe6] hover:bg-[#e5dfd4] text-[#07080d] text-sm tracking-[-0.01em]'
              : 'h-10 px-6 bg-[#111520] hover:bg-[#192030] text-[#f4efe6] text-sm border border-[#7b8ba5]/30'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          ) : isFinished ? (
            <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-current shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">{buttonLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadMp4}
          disabled={downloadState === 'fetching'}
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#7b8ba5]/25 bg-[#0e121c] px-4 text-xs font-medium text-[#cbd5e1] hover:border-[#7b8ba5]/50 hover:text-[#f4efe6] transition-colors cursor-pointer disabled:opacity-75"
        >
          {downloadState === 'ready' ? (
            <Check className="w-3.5 h-3.5 shrink-0 text-[#34d399]" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span className="tabular-nums">
            {downloadState === 'fetching'
              ? `Menyiapkan ${downloadProgress}%`
              : downloadState === 'ready'
                ? 'Simpan MP4'
                : 'Download MP4'}
          </span>
        </button>
      </div>

      {downloadError && (
        <p className="text-xs text-[#fca5a5]" role="alert">
          {downloadError}
        </p>
      )}

      {/* Android-Friendly Video Preview & Save / Share Sheet */}
      {exportSheetOpen && blobUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080d]/90 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Unduh Video MP4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#232b3a] bg-[#0d111a] p-5 text-[#f4efe6] animate__animated animate__zoomIn ui-modal-pop">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold tracking-[-0.01em] text-white">
                  Unduh Video MP4
                </h3>
                <p className="mt-0.5 text-xs text-[#94a3b8]">
                  Simpan file langsung ke perangkat atau bagikan lewat menu di bawah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportSheetOpen(false)}
                aria-label="Tutup"
                className="rounded-md p-1.5 text-[#94a3b8] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-lg border border-[#232b3a] bg-black aspect-square">
              <video
                src={blobUrl}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={blobUrl}
                download={MP4_FILENAME}
                className="inline-flex flex-1 min-w-[140px] h-10 items-center justify-center gap-1.5 rounded-md bg-[#f4efe6] px-4 text-xs font-semibold text-[#07080d] hover:bg-[#e5dfd4] transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Simpan MP4</span>
              </a>

              {canShareFile && (
                <button
                  type="button"
                  onClick={handleAndroidShareFile}
                  className="inline-flex flex-1 min-w-[140px] h-10 items-center justify-center gap-1.5 rounded-md border border-[#334155] bg-[#161e2e] px-4 text-xs font-semibold text-[#e2e8f0] hover:bg-[#1e293b] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Bagikan / Simpan ke HP</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
