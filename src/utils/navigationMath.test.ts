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
import {
  computeCharReveal,
  computeSceneCamera2D,
  computeSceneEnvelope,
  computeWordPop,
  formatTimecode60,
  smootherstep,
  UI_SCENE_WINDOWS,
} from './uiLirikEngine';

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

test('findActiveCueIndex waits for 5.15s instrumental intro before Verse I vocal entry', () => {
  assert.equal(findActiveCueIndex(REFF_CUES, 1.5), 0); // intro organ pad
  assert.equal(findActiveCueIndex(REFF_CUES, 4.5), 0); // intro drum/guitar pickup still waiting for vocal
  assert.equal(findActiveCueIndex(REFF_CUES, 5.5), 1); // "To the tempo of your uptight"
  assert.equal(findActiveCueIndex(REFF_CUES, 8.5), 2); // "Is the flicker of a streetlight"
  assert.equal(findActiveCueIndex(REFF_CUES, 11.5), 3); // "You know this moment, don't you?"
  assert.equal(findActiveCueIndex(REFF_CUES, 15.5), 4); // "And time is strangely calm now"
  assert.equal(findActiveCueIndex(REFF_CUES, 18.0), 5); // "'Cause everybody's gone, it's"
  assert.equal(findActiveCueIndex(REFF_CUES, 20.2), 6); // "It's just you and your anger"
  assert.equal(findActiveCueIndex(REFF_CUES, 24.0), 7); // "Oh, golden boy, don't act like you were kind"
  assert.equal(findActiveCueIndex(REFF_CUES, 28.5), 8); // "You were mine, but you were awful every time"
  assert.equal(findActiveCueIndex(REFF_CUES, 31.8), 9); // "So don't tell them what you told me"
  assert.equal(findActiveCueIndex(REFF_CUES, 34.4), 10); // "Don't hold me like you know me"
  assert.equal(findActiveCueIndex(REFF_CUES, 38.0), 11); // "I would rather burn forever"
  assert.equal(findActiveCueIndex(REFF_CUES, 41.5), 12); // "But you should know that I died slow"
  assert.equal(findActiveCueIndex(REFF_CUES, 45.5), 13); // "Running through the halls of your haunted home"
  assert.equal(findActiveCueIndex(REFF_CUES, 49.5), 14); // "And the toughest part is that we both know"
  assert.equal(findActiveCueIndex(REFF_CUES, 52.5), 15); // "What happened to you"
  assert.equal(findActiveCueIndex(REFF_CUES, 55.0), 16); // "Why you're out on your own"
  assert.equal(findActiveCueIndex(REFF_CUES, 59.0), 17); // "Merry Christmas, please don't call"
  assert.equal(findActiveCueIndex(REFF_CUES, 64.0), 18); // maps outro
});

test('computeReffSnapshot tracks distinct scene IDs and mapPose cleanly at 112.3 BPM', () => {
  assert.equal(SONG_METADATA.bpm, 112.3);

  const sIntroLate = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 4.8);
  assert.equal(sIntroLate.sceneId, 'intro');

  const sTangents = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 34.4);
  assert.equal(sTangents.sceneId, 'tangents');
  assert.equal(sTangents.sceneCues.length, 1);

  const sAsh = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 41.5);
  assert.equal(sAsh.sceneId, 'ash');
  assert.equal(sAsh.sceneCues.length, 1);

  const sBridge = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 55.0);
  assert.equal(sBridge.sceneId, 'bridge');
  assert.equal(sBridge.sceneCues.length, 1);

  const sMaps = computeReffSnapshot(REFF_CUES, ROUTE_POINTS, 64.25);
  assert.equal(sMaps.sceneId, 'maps');
  assert.ok(sMaps.mapPose.progress > 0.45 && sMaps.mapPose.progress < 0.55);
});

test('computeSceneCamera3D returns smooth <= 8deg transforms for all 19 scenes', () => {
  for (const id of [
    'intro',
    'tempo',
    'cinema',
    'moment',
    'calm',
    'empty',
    'fracture',
    'halo',
    'echo',
    'whisper',
    'tangents',
    'ember',
    'ash',
    'corridor',
    'spline',
    'folio',
    'bridge',
    'finale',
    'maps',
  ] as const) {
    for (const p of [0, 0.5, 1]) {
      const pose = computeSceneCamera3D(id, p);
      assert.ok(Number.isFinite(pose.rotateX));
      assert.ok(Number.isFinite(pose.rotateY));
      assert.ok(Number.isFinite(pose.rotateZ));
      assert.ok(Math.abs(pose.rotateX) <= 8, `${id} rotateX=${pose.rotateX} exceeds 8deg`);
      assert.ok(Math.abs(pose.rotateY) <= 8, `${id} rotateY=${pose.rotateY} exceeds 8deg`);
      assert.ok(Math.abs(pose.rotateZ) <= 8, `${id} rotateZ=${pose.rotateZ} exceeds 8deg`);
    }
  }
});

test('typedTextFromWords reveals words strictly in sync with vocal onset/offset', () => {
  const words = [
    { text: 'What', start: 51.78, end: 52.08 },
    { text: 'happened', start: 52.08, end: 52.78 },
  ];
  assert.equal(typedTextFromWords(words, 'What happened', 51.5), '');
  assert.equal(typedTextFromWords(words, 'What happened', 52.08), 'What h');
  assert.equal(typedTextFromWords(words, 'What happened', 52.8), 'What happened');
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
  assert.equal(computeStreetlightIntensity(5.0), 0.84);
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

test('UI_SCENE_WINDOWS covers 0.00s..67.00s contiguously across 8 UI scenes', () => {
  assert.equal(UI_SCENE_WINDOWS.length, 8);
  assert.equal(UI_SCENE_WINDOWS[0].start, 0);
  assert.equal(UI_SCENE_WINDOWS[7].end, REFF_DURATION);
  for (let i = 1; i < UI_SCENE_WINDOWS.length; i++) {
    assert.equal(UI_SCENE_WINDOWS[i].start, UI_SCENE_WINDOWS[i - 1].end);
  }
});

test('computeSceneEnvelope handles smootherstep cross-dissolve and edge blur cleanly', () => {
  const maps = UI_SCENE_WINDOWS[0];
  const spotify = UI_SCENE_WINDOWS[1];

  const midHold = computeSceneEnvelope(maps, 6.0);
  assert.equal(midHold.visible, true);
  assert.equal(midHold.opacity, 1);
  assert.equal(midHold.blurPx, 0);

  // At exact boundary 13.45s, adjacent scenes cross-dissolve evenly with light blur
  const boundaryA = computeSceneEnvelope(maps, 13.45);
  const boundaryB = computeSceneEnvelope(spotify, 13.45);
  assert.ok(Math.abs(boundaryA.opacity - 0.5) < 0.01);
  assert.ok(Math.abs(boundaryB.opacity - 0.5) < 0.01);
  assert.ok(boundaryA.blurPx > 0 && boundaryA.blurPx <= 6);
});

test('computeSceneCamera2D keeps subtle rotateZ and positive tx on left-aligned zoom-ins', () => {
  for (const win of UI_SCENE_WINDOWS) {
    const mid = (win.start + win.end) * 0.5;
    const cam = computeSceneCamera2D(win.id, mid);
    assert.ok(Number.isFinite(cam.tx) && Number.isFinite(cam.ty));
    assert.ok(cam.scale >= 1.0 && cam.scale <= 1.48);
    assert.ok(Math.abs(cam.rotateZ) <= 2.5, `${win.id} rotateZ=${cam.rotateZ}`);
  }
  // X Scene & WordPad & Settings zoom-in must maintain non-negative tx so first word never clips left
  assert.ok(computeSceneCamera2D('x', 40.5).tx > 0);
  assert.ok(computeSceneCamera2D('wordpad', 53.0).tx > 0);
  assert.ok(computeSceneCamera2D('settings', 24.0).tx > 0);
});

test('computeCharReveal, computeWordPop, smootherstep, and formatTimecode60 are deterministic', () => {
  assert.equal(smootherstep(0, 1, 0), 0);
  assert.equal(smootherstep(0, 1, 0.5), 0.5);
  assert.equal(smootherstep(0, 1, 1), 1);

  const preChar = computeCharReveal(5.5, 5.4);
  assert.equal(preChar.opacity, 0);
  const midChar = computeCharReveal(5.5, 5.66);
  assert.ok(midChar.opacity > 0.5 && midChar.opacity < 1);
  const doneChar = computeCharReveal(5.5, 6.0);
  assert.equal(doneChar.opacity, 1);

  assert.equal(computeWordPop(40.2, 41.25, 40.0).lit, false);
  assert.equal(computeWordPop(40.2, 41.25, 40.5).lit, true);
  assert.equal(formatTimecode60(43.75), '00:00:43:45');
});

