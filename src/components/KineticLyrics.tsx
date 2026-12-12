import type { CSSProperties } from 'react';
import { type WordTiming } from '../data/songData';
import { clamp } from '../utils/navigationMath';
import { computeCharReveal, computeWordPop } from '../utils/uiLirikEngine';

interface KineticTypedTextProps {
  words: WordTiming[];
  clipTime: number;
  className?: string;
  charDuration?: number;
  showCaret?: boolean;
  caretColor?: string;
  accentClassName?: string;
}

/**
 * Per-word `white-space: nowrap` wrappers with per-character `easeOutCubic` reveal
 * (`opacity 0->1`, `translateY 14px->0`, `scale 0.88->1`) so words never break mid-word.
 */
export function KineticTypedText({
  words,
  clipTime,
  className = '',
  charDuration = 0.32,
  showCaret = false,
  caretColor = '#f4efe6',
  accentClassName = '',
}: KineticTypedTextProps) {
  const firstStart = words[0]?.start ?? 0;
  const lastEnd = words[words.length - 1]?.end ?? 0;
  const caretBlinkOn = Math.floor(clipTime * 2.4) % 2 === 0 || clipTime <= lastEnd + 0.15;

  return (
    <span className={className}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word.text);
        const wordDur = Math.max(0.12, word.end - word.start);
        const wordSpan = Math.max(0.06, wordDur * 0.72);
        const step = chars.length > 1 ? wordSpan / (chars.length - 1) : 0;

        return (
          <span key={`${word.text}-${wIdx}`}>
            <span
              style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
              className={word.accent && accentClassName ? accentClassName : undefined}
            >
              {chars.map((ch, cIdx) => {
                const charStart = word.start - 0.02 + cIdx * step;
                const { opacity, translateY, scale } = computeCharReveal(
                  charStart,
                  clipTime,
                  charDuration
                );
                return (
                  <span
                    key={cIdx}
                    style={{
                      display: 'inline-block',
                      opacity,
                      transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
            {wIdx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
      {showCaret && clipTime >= firstStart - 0.25 && (
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: '2.5px',
            height: '0.92em',
            marginLeft: '3px',
            verticalAlign: '-0.1em',
            backgroundColor: caretColor,
            opacity: caretBlinkOn ? 0.92 : 0.12,
          }}
        />
      )}
    </span>
  );
}

interface KineticWordGlowLyricsProps {
  words: WordTiming[];
  clipTime: number;
  className?: string;
  litColor?: string;
  mutedColor?: string;
  accentColor?: string;
  glowColor?: string;
  accentItalic?: boolean;
}

/**
 * Word-by-word `easeOutCubic` glow + `easeOutBack` vertical pop (`14px->0`, `scale 0.94->1.0`)
 * for Spotify, Chat, Video Editor, and Apple Music synced lyric lines.
 */
export function KineticWordGlowLyrics({
  words,
  clipTime,
  className = '',
  litColor = '#f8fafc',
  mutedColor = 'rgba(203, 213, 225, 0.34)',
  accentColor = '#fca5a5',
  glowColor = 'rgba(248, 250, 252, 0.42)',
  accentItalic = false,
}: KineticWordGlowLyricsProps) {
  return (
    <span className={className}>
      {words.map((word, idx) => {
        const { lit, glow, translateY, scale } = computeWordPop(
          word.start,
          word.end,
          clipTime
        );
        const color = lit ? (word.accent ? accentColor : litColor) : mutedColor;
        const glowBlur = lit ? (6 + glow * 14).toFixed(1) : '0';
        const style: CSSProperties = {
          display: 'inline-block',
          whiteSpace: 'nowrap',
          color,
          fontStyle: word.accent && accentItalic ? 'italic' : undefined,
          transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
          textShadow: lit ? `0 0 ${glowBlur}px ${glowColor}` : 'none',
          opacity: lit ? clamp(0.65 + glow * 0.35, 0, 1) : 1,
        };

        return (
          <span key={`${word.text}-${idx}`}>
            <span style={style}>{word.text}</span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}
