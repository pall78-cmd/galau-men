import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REFF_CUES,
  REFF_DURATION,
  ROUTE_POINTS,
  SONG_METADATA,
} from '../data/songData';
import {
  buildCompletedRoutePath,
  computeReffSnapshot,
  computeSceneCamera3D,
  computeStreetlightIntensity,
  evaluateCubicBezier,
  findActiveCueIndex,
  formatTime,
  interpolatePolylinePose,
  lerpAngleDeg,
  typedTextFromWords,
} from './navigationMath';

test('formatTime formats mm:ss accurately', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(REFF_DURATION), '1:07');
});

test('REFF_CUES uses the single local MP3 and matches all 17 user lyrics in order (>= 45s)', () => {
  assert.ok(REFF_DURATION >= 45);
  assert.ok(SONG_METADATA.audioUrl.startsWith('/assets/aistudio/'));
  assert.equal(REFF_CUES.length, 19);
  assert.equal(REFF_CUES[0].time, 0);
  assert.equal(REFF_CUES[REFF_CUES.length - 1].endTime, REFF_DURATION);

  for (let i = 0; i < REFF_CUES.length; i++) {
    const cue = REFF_CUES[i];
    if (i > 0) {
      assert.equal(cue.time, REFF_CUES[i - 1].endTime);
    }
    if (cue.sceneId !== 'intro' && cue.sceneId !== 'maps') {
      assert.ok(cue.words.length > 0, `Expected word timings for ${cue.id}`);
      for (const word of cue.words) {
        assert.ok(word.start >= cue.time, `${cue.id} word "${word.text}" starts before cue`);
        assert.ok(word.end <= cue.endTime, `${cue.id} word "${word.text}" ends after cue`);
      }
    }
  }

  const expectedLyrics = [
    'To the tempo of your uptight',
    'Is the flicker of a streetlight',
    "You know this moment, don't you?",
    'And time is strangely calm now',
    "'Cause everybody's gone, it's",
    "It's just you and your anger",
    "Oh, golden boy, don't act like you were kind",
    'You were mine, but you were awful every time',
    "So don't tell them what you told me",
    "Don't hold me like you know me",
    'I would rather burn forever',
    'But you should know that I died slow',
    'Running through the halls of your haunted home',
    'And the toughest part is that we both know',
    'What happened to you',
    "Why you're out on your own",
    "Merry Christmas, please don't call",
  ];

  const vocalLyrics = REFF_CUES.slice(1, 18).map((c) => c.lyric);
  assert.deepEqual(vocalLyrics, expectedLyrics);
});

test('findActiveCueIndex matches acoustically aligned 67.0s Bleachers MP3 timeline', () => {
  assert.equal(findActiveCueIndex(REFF_CUES, 1.5), 0); // intro
  assert.equal(findActiveCueIndex(REFF_CUES, 3.8), 1); // "To the tempo of your uptight"
  assert.equal(findActiveCueIndex(REFF_CUES, 6.8), 2); // "Is the flicker of a streetlight"
  assert.equal(findActiveCueIndex(REFF_CUES, 11.5), 3); // "You know this moment, don't you?"
  assert.equal(findActiveCueIndex(REFF_CUES, 15.5), 4); // "And time is strangely calm now"
  assert.equal(findActiveCueIndex(REFF_CUES, 18.8), 5); // "'Cause everybody's gone, it's"
  assert.equal(findActiveCueIndex(REFF_CUES, 21.0), 6); // "It's just you and your anger"
  assert.equal(findActiveCueIndex(REFF_CUES, 24.0), 7); // "Oh, golden boy, don't act like you were kind"
  assert.equal(findActiveCueIndex(REFF_CUES, 28.5), 8); // "You were mine, but you were awful every time"
  assert.equal(findActiveCueIndex(REFF_CUES, 31.8), 9); // "So don't tell them what you told me"
  assert.equal(findActiveCueIndex(REFF_CUES, 34.4), 10); // "Don't hold me like you know me"
  assert.equal(findActiveCueIndex(REFF_CUES, 38.2), 11); // "I would rather burn forever"
  assert.equal(findActiveCueIndex(REFF_CUES, 42.5), 12); // "But you should know that I died slow"
  assert.equal(findActiveCueIndex(REFF_CUES, 48.0), 13); // "Running through the halls of your haunted home"
  assert.equal(findActiveCueIndex(REFF_CUES, 52.0), 14); // "And the toughest part is that we both know"
  assert.equal(findActiveCueIndex(REFF_CUES, 55.0), 15); // "What happened to you"
  assert.equal(findActiveCueIndex(REFF_CUES, 57.9), 16); // "Why you're out on your own"
  assert.equal(findActiveCueIndex(REFF_CUES, 60.5), 17); // "Merry Christmas, please don't call"
  assert.equal(findActiveCueIndex(REFF_CUES, 65.0), 18); // maps outro
});

test('computeReffSnapshot tracks contiguous sceneCues and mapPose cleanly', () => {
  const sIntro = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 1.5);
  assert.equal(sIntro.sceneId, 'intro');

  const sCallLog = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 34.4);
  assert.equal(sCallLog.sceneId, 'calllog');
  assert.equal(sCallLog.sceneCues.length, 2);

  const sEmber = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 42.5);
  assert.equal(sEmber.sceneId, 'ember');
  assert.equal(sEmber.sceneCues.length, 2);

  const sNotes = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 57.5);
  assert.equal(sNotes.sceneId, 'notes');
  assert.equal(sNotes.sceneCues.length, 2);

  const sMaps = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 65.325);
  assert.equal(sMaps.sceneId, 'maps');
  assert.ok(sMaps.mapPose.progress > 0.45 && sMaps.mapPose.progress < 0.55);
});

test('computeSceneCamera3D returns smooth non-NaN 3D transforms for all scene types', () => {
  for (const id of [
    'intro',
    'tempo',
    'cinema',
    'ios',
    'search',
    'calllog',
    'ember',
    'spline',
    'notes',
    'spotlight',
    'maps',
  ] as const) {
    const pose = computeSceneCamera3D(id, 0.5);
    assert.ok(Number.isFinite(pose.rotateX));
    assert.ok(Number.isFinite(pose.rotateY));
  }
});

test('typedTextFromWords reveals words strictly in sync with vocal onset/offset', () => {
  const words = [
    { text: 'What', start: 54.2, end: 54.45 },
    { text: 'happened', start: 54.45, end: 55.25 },
  ];
  assert.equal(typedTextFromWords(words, 'What happened', 54.1), '');
  assert.equal(typedTextFromWords(words, 'What happened', 54.45), 'What h');
  assert.equal(typedTextFromWords(words, 'What happened', 55.3), 'What happened');
});

test('evaluateCubicBezier and computeStreetlightIntensity are deterministic', () => {
  const start = evaluateCubicBezier(
    0,
    { x: 24, y: 126 },
    { x: 190, y: 126 },
    { x: 220, y: 24 },
    { x: 536, y: 24 }
  );
  const end = evaluateCubicBezier(
    1,
    { x: 24, y: 126 },
    { x: 190, y: 126 },
    { x: 220, y: 24 },
    { x: 536, y: 24 }
  );
  assert.equal(start.x, 24);
  assert.equal(end.x, 536);
  assert.equal(computeStreetlightIntensity(5.0), 0.78);
});

test('lerpAngleDeg wraps cleanly across 0/360', () => {
  assert.equal(lerpAngleDeg(350, 10, 0.5), 360);
});

test('interpolatePolylinePose and buildCompletedRoutePath compute valid SVG paths', () => {
  const pose = interpolatePolylinePose(ROUTE_POINTS, 0.5);
  assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.y));
  const path = buildCompletedRoutePath(ROUTE_POINTS, 0.5);
  assert.ok(path.startsWith(`M ${ROUTE_POINTS[0].x} ${ROUTE_POINTS[0].y}`));
});
