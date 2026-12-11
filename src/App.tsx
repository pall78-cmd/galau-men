import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { SynthBackingEngine } from './audio/synthEngine';
import { CityMapCanvas } from './components/CityMapCanvas';
import { ReffStage } from './components/ReffStage';
import { REFF_CUES, REFF_DURATION, ROUTE_POINTS, SONG_METADATA } from './data/songData';
import { clamp, computeReffSnapshot, formatTime } from './utils/navigationMath';

const TARGET_AUDIO_GAIN = 0.85;
const OUTRO_FADE_SEC = 1.6;

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [clipTime, setClipTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autostart);
  const [hasStarted, setHasStarted] = useState(autostart);
  const [mediaReady, setMediaReady] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const synthRef = useRef<SynthBackingEngine | null>(null);
  const usingSynthFallbackRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const mediaAnchorRef = useRef<{ mediaTime: number; perfTime: number } | null>(null);
  const outroScheduledRef = useRef(false);
  const clipTimeRef = useRef(0);
  clipTimeRef.current = clipTime;

  const snapshot = useMemo(
    () => computeReffSnapshot(REFF_CUES, ROUTE_POINTS, clipTime),
    [clipTime]
  );

  const isFinished = clipTime >= REFF_DURATION - 0.05;

  const ensureAudioPipeline = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
          gainRef.current.gain.linearRampToValueAtTime(TARGET_AUDIO_GAIN, now + 0.08);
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
          const subFrameOffset = clamp((now - mediaAnchorRef.current.perfTime) / 1000, 0, 0.018);
          const syncedTime = clamp(
            mediaAnchorRef.current.mediaTime + subFrameOffset,
            0,
            REFF_DURATION + 0.02
          );

          if (syncedTime >= REFF_DURATION - OUTRO_FADE_SEC && !outroScheduledRef.current) {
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
  }, [isPlaying, ensureAudioPipeline]);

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

  const buttonLabel = isPlaying
    ? 'Pause'
    : isFinished
      ? 'Replay'
      : hasStarted
        ? 'Resume'
        : 'Play';

  return (
    <main
      className="relative w-screen h-screen overflow-hidden bg-[#07080d] select-none"
      data-app-state={isPlaying ? 'playing' : isFinished ? 'finished' : 'ready'}
      data-active-scene={snapshot.sceneId}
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

      {/* Active Visual Stage */}
      {hasStarted ? (
        <ReffStage snapshot={snapshot} isPlaying={isPlaying} />
      ) : (
        /* Initial Frame: Editorial Composition Anchored Directly on Live 3D Night City Map */
        <div className="relative w-full h-full">
          <div className="absolute inset-0">
            <CityMapCanvas
              pose={snapshot.mapPose}
              clipTime={0}
              isPlaying={false}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#07080d] via-[#0b0d14]/85 to-transparent"
            aria-hidden="true"
          />
          <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-end px-6 pb-24 sm:px-8 sm:pb-12">
            <div className="max-w-xl sm:pr-40">
              <h1
                className="font-editorial text-4xl sm:text-5xl font-medium tracking-[-0.02em] text-[#eef0f5] leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                {SONG_METADATA.title}
              </h1>
              <p className="mt-3 text-sm font-normal text-[#a3a9b8] tabular-nums">
                {SONG_METADATA.artist} · {formatTime(REFF_DURATION)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strictly ONE Interactive Play / Pause / Replay Button */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-30 ${
          !hasStarted ? 'bottom-8 sm:bottom-12' : 'bottom-6'
        }`}
      >
        <div
          className={`mx-auto flex ${
            !hasStarted
              ? 'max-w-5xl justify-start px-6 sm:justify-end sm:px-8'
              : 'justify-center'
          }`}
        >
          <button
            type="button"
            onClick={handleSingleButtonClick}
            aria-label={buttonLabel}
            className={`pointer-events-auto inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#eef0f5] ${
              !hasStarted
                ? 'h-12 px-6 bg-[#eef0f5] hover:bg-[#dce0ea] text-[#07080d] text-sm sm:text-base'
                : 'h-9 px-4 bg-[#11141c] hover:bg-[#1a1e28] text-[#eef0f5] text-sm border border-[#eef0f5]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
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
        </div>
      </div>
    </main>
  );
}
