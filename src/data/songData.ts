export type ReffSceneId =
  | 'intro'
  | 'tempo'
  | 'cinema'
  | 'moment'
  | 'calm'
  | 'empty'
  | 'fracture'
  | 'halo'
  | 'echo'
  | 'whisper'
  | 'tangents'
  | 'ember'
  | 'ash'
  | 'corridor'
  | 'spline'
  | 'folio'
  | 'bridge'
  | 'finale'
  | 'maps';

export type ManeuverType = 'depart' | 'straight' | 'turn-right' | 'turn-left' | 'arrive';

export interface RoutePoint {
  x: number;
  y: number;
}

export interface WordTiming {
  text: string;
  start: number;
  end: number;
  accent?: boolean;
}

export interface ReffCue {
  id: string;
  time: number; // chronological seconds (0.0 .. 67.0), locked directly to audited MP3 vocal onsets
  endTime: number;
  sceneId: ReffSceneId;
  lyric: string;
  words: WordTiming[];
  secondaryText?: string;
  maneuver: ManeuverType;
  streetName: string;
  intensity: number; // 1..3
}

export const REFF_DURATION = 67.0;

export const SONG_METADATA = {
  title: "Merry Christmas, Please Don't Call",
  artist: 'Bleachers',
  sectionName: 'Intro · Verse I · Pre-Chorus · Chorus I',
  bpm: 112.3,
  duration: REFF_DURATION,
  audioUrl:
    '/assets/aistudio/Bleachers_-_Merry_Christmas__Please_Don_t_Call__Official_Music_Video__MP3_320K__4dbfc254.mp3',
};

export const ROUTE_POINTS: RoutePoint[] = [
  { x: 760, y: 1140 },
  { x: 760, y: 880 },
  { x: 1080, y: 880 },
  { x: 1080, y: 600 },
  { x: 1380, y: 600 },
];

// 19 chronological cues (0.00s .. 67.00s) audited directly against the Bleachers MP3 audio stream.
// Instrumental intro holds 0.00s .. 5.15s before the first vocal syllable ("To") enters at 5.22s.
export const REFF_CUES: ReffCue[] = [
  // --- INSTRUMENTAL INTRO LEAD-IN (0.00s - 5.15s) ---
  {
    id: 'cue-0',
    time: 0.0,
    endTime: 5.15,
    sceneId: 'intro',
    lyric: "Merry Christmas, Please Don't Call",
    words: [],
    secondaryText: 'Bleachers · Intro',
    maneuver: 'depart',
    streetName: 'Uptight Ave',
    intensity: 1,
  },

  // --- VERSE I (5.15s - 30.65s) ---
  {
    id: 'cue-1',
    time: 5.15,
    endTime: 7.35,
    sceneId: 'tempo',
    lyric: 'To the tempo of your uptight',
    words: [
      { text: 'To', start: 5.22, end: 5.42 },
      { text: 'the', start: 5.42, end: 5.58 },
      { text: 'tempo', start: 5.58, end: 6.05 },
      { text: 'of', start: 6.05, end: 6.28 },
      { text: 'your', start: 6.28, end: 6.55 },
      { text: 'uptight', start: 6.55, end: 7.28, accent: true },
    ],
    maneuver: 'depart',
    streetName: 'Uptight Ave',
    intensity: 1,
  },
  {
    id: 'cue-2',
    time: 7.35,
    endTime: 10.65,
    sceneId: 'cinema',
    lyric: 'Is the flicker of a streetlight',
    words: [
      { text: 'Is', start: 7.35, end: 7.55 },
      { text: 'the', start: 7.55, end: 7.72 },
      { text: 'flicker', start: 7.72, end: 8.22, accent: true },
      { text: 'of', start: 8.22, end: 8.42 },
      { text: 'a', start: 8.42, end: 8.58 },
      { text: 'streetlight', start: 8.58, end: 9.65, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Streetlight Blvd',
    intensity: 2,
  },
  {
    id: 'cue-3',
    time: 10.65,
    endTime: 13.45,
    sceneId: 'moment',
    lyric: "You know this moment, don't you?",
    words: [
      { text: 'You', start: 10.75, end: 11.05 },
      { text: 'know', start: 11.05, end: 11.55 },
      { text: 'this', start: 11.55, end: 11.85 },
      { text: 'moment,', start: 11.85, end: 12.45, accent: true },
      { text: "don't", start: 12.45, end: 12.75 },
      { text: 'you?', start: 12.75, end: 13.35 },
    ],
    maneuver: 'straight',
    streetName: 'Streetlight Blvd',
    intensity: 1,
  },
  {
    id: 'cue-4',
    time: 13.45,
    endTime: 17.15,
    sceneId: 'calm',
    lyric: 'And time is strangely calm now',
    words: [
      { text: 'And', start: 13.48, end: 13.85 },
      { text: 'time', start: 13.85, end: 14.35 },
      { text: 'is', start: 14.35, end: 14.68 },
      { text: 'strangely', start: 14.68, end: 15.55, accent: true },
      { text: 'calm', start: 15.55, end: 16.35, accent: true },
      { text: 'now', start: 16.35, end: 17.05 },
    ],
    maneuver: 'turn-right',
    streetName: 'Calm Night Rd',
    intensity: 1,
  },
  {
    id: 'cue-5',
    time: 17.15,
    endTime: 19.05,
    sceneId: 'empty',
    lyric: "'Cause everybody's gone, it's",
    words: [
      { text: "'Cause", start: 17.18, end: 17.48 },
      { text: "everybody's", start: 17.48, end: 18.35 },
      { text: 'gone,', start: 18.35, end: 18.75, accent: true },
      { text: "it's", start: 18.75, end: 19.02 },
    ],
    maneuver: 'straight',
    streetName: 'Calm Night Rd',
    intensity: 1,
  },
  {
    id: 'cue-6',
    time: 19.05,
    endTime: 21.95,
    sceneId: 'fracture',
    lyric: "It's just you and your anger",
    words: [
      { text: "It's", start: 19.08, end: 19.35 },
      { text: 'just', start: 19.35, end: 19.7 },
      { text: 'you', start: 19.7, end: 20.0 },
      { text: 'and', start: 20.0, end: 20.25 },
      { text: 'your', start: 20.25, end: 20.55 },
      { text: 'anger', start: 20.55, end: 21.75, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Calm Night Rd',
    intensity: 3,
  },
  {
    id: 'cue-7',
    time: 21.95,
    endTime: 26.65,
    sceneId: 'halo',
    lyric: "Oh, golden boy, don't act like you were kind",
    words: [
      { text: 'Oh,', start: 22.02, end: 22.4 },
      { text: 'golden', start: 22.4, end: 22.75, accent: true },
      { text: 'boy,', start: 22.75, end: 23.28, accent: true },
      { text: "don't", start: 23.4, end: 24.1 },
      { text: 'act', start: 24.15, end: 24.45 },
      { text: 'like', start: 24.45, end: 24.75 },
      { text: 'you', start: 24.75, end: 25.0 },
      { text: 'were', start: 25.0, end: 25.3 },
      { text: 'kind', start: 25.3, end: 26.4, accent: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Golden Ave',
    intensity: 2,
  },
  {
    id: 'cue-8',
    time: 26.65,
    endTime: 30.65,
    sceneId: 'echo',
    lyric: 'You were mine, but you were awful every time',
    words: [
      { text: 'You', start: 26.75, end: 27.15 },
      { text: 'were', start: 27.15, end: 27.65 },
      { text: 'mine,', start: 27.65, end: 28.4, accent: true },
      { text: 'but', start: 28.55, end: 28.75 },
      { text: 'you', start: 28.75, end: 28.95 },
      { text: 'were', start: 28.95, end: 29.2 },
      { text: 'awful', start: 29.2, end: 29.8, accent: true },
      { text: 'every', start: 29.8, end: 30.05 },
      { text: 'time', start: 30.05, end: 30.52, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Golden Ave',
    intensity: 2,
  },

  // --- PRE-CHORUS (30.65s - 43.75s) ---
  {
    id: 'cue-9',
    time: 30.65,
    endTime: 33.4,
    sceneId: 'whisper',
    lyric: "So don't tell them what you told me",
    words: [
      { text: 'So', start: 30.72, end: 31.02 },
      { text: "don't", start: 31.02, end: 31.42 },
      { text: 'tell', start: 31.42, end: 31.88 },
      { text: 'them', start: 31.88, end: 32.25 },
      { text: 'what', start: 32.25, end: 32.55 },
      { text: 'you', start: 32.55, end: 32.8 },
      { text: 'told', start: 32.8, end: 33.12, accent: true },
      { text: 'me', start: 33.12, end: 33.36, accent: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Hollow Line Rd',
    intensity: 2,
  },
  {
    id: 'cue-10',
    time: 33.4,
    endTime: 35.6,
    sceneId: 'tangents',
    lyric: "Don't hold me like you know me",
    words: [
      { text: "Don't", start: 33.42, end: 33.72 },
      { text: 'hold', start: 33.72, end: 33.98, accent: true },
      { text: 'me', start: 33.98, end: 34.25 },
      { text: 'like', start: 34.25, end: 34.5 },
      { text: 'you', start: 34.5, end: 34.72 },
      { text: 'know', start: 34.72, end: 35.05, accent: true },
      { text: 'me', start: 35.05, end: 35.48 },
    ],
    maneuver: 'straight',
    streetName: 'Hollow Line Rd',
    intensity: 2,
  },
  {
    id: 'cue-11',
    time: 35.6,
    endTime: 39.35,
    sceneId: 'ember',
    lyric: 'I would rather burn forever',
    words: [
      { text: 'I', start: 35.65, end: 35.95 },
      { text: 'would', start: 35.95, end: 36.35 },
      { text: 'rather', start: 36.35, end: 37.15 },
      { text: 'burn', start: 37.4, end: 37.85, accent: true },
      { text: 'forever', start: 37.85, end: 39.2, accent: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Cinder Crossing',
    intensity: 3,
  },
  {
    id: 'cue-12',
    time: 39.35,
    endTime: 43.75,
    sceneId: 'ash',
    lyric: 'But you should know that I died slow',
    words: [
      { text: 'But', start: 39.38, end: 39.65 },
      { text: 'you', start: 39.65, end: 39.9 },
      { text: 'should', start: 39.9, end: 40.2 },
      { text: 'know', start: 40.2, end: 41.25, accent: true },
      { text: 'that', start: 41.4, end: 41.95 },
      { text: 'I', start: 42.0, end: 42.45 },
      { text: 'died', start: 42.5, end: 43.0, accent: true },
      { text: 'slow', start: 43.0, end: 43.65, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Cinder Crossing',
    intensity: 2,
  },

  // --- CHORUS I (43.75s - 61.50s) ---
  {
    id: 'cue-13',
    time: 43.75,
    endTime: 48.05,
    sceneId: 'corridor',
    lyric: 'Running through the halls of your haunted home',
    words: [
      { text: 'Running', start: 43.78, end: 44.2 },
      { text: 'through', start: 44.2, end: 44.45 },
      { text: 'the', start: 44.45, end: 44.68 },
      { text: 'halls', start: 44.68, end: 45.6 },
      { text: 'of', start: 45.65, end: 45.98 },
      { text: 'your', start: 46.0, end: 46.35 },
      { text: 'haunted', start: 46.35, end: 47.0, accent: true },
      { text: 'home', start: 47.0, end: 47.78, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Haunted Home Rd',
    intensity: 3,
  },
  {
    id: 'cue-14',
    time: 48.05,
    endTime: 51.75,
    sceneId: 'spline',
    lyric: 'And the toughest part is that we both know',
    words: [
      { text: 'And', start: 48.08, end: 48.35 },
      { text: 'the', start: 48.35, end: 48.62 },
      { text: 'toughest', start: 48.62, end: 49.25, accent: true },
      { text: 'part', start: 49.25, end: 49.95, accent: true },
      { text: 'is', start: 50.0, end: 50.25 },
      { text: 'that', start: 50.25, end: 50.55 },
      { text: 'we', start: 50.55, end: 50.9 },
      { text: 'both', start: 50.9, end: 51.25, accent: true },
      { text: 'know', start: 51.25, end: 51.68, accent: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Memory Overpass',
    intensity: 3,
  },
  {
    id: 'cue-15',
    time: 51.75,
    endTime: 53.95,
    sceneId: 'folio',
    lyric: 'What happened to you',
    words: [
      { text: 'What', start: 51.78, end: 52.08 },
      { text: 'happened', start: 52.08, end: 52.78 },
      { text: 'to', start: 52.78, end: 53.15 },
      { text: 'you', start: 53.15, end: 53.85, accent: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Baggage Blvd',
    intensity: 2,
  },
  {
    id: 'cue-16',
    time: 53.95,
    endTime: 56.45,
    sceneId: 'bridge',
    lyric: "Why you're out on your own",
    words: [
      { text: 'Why', start: 53.98, end: 54.25 },
      { text: "you're", start: 54.25, end: 54.65 },
      { text: 'out', start: 54.65, end: 55.02 },
      { text: 'on', start: 55.02, end: 55.28 },
      { text: 'your', start: 55.28, end: 55.6 },
      { text: 'own', start: 55.6, end: 56.35, accent: true },
    ],
    maneuver: 'straight',
    streetName: 'Winter Riverway',
    intensity: 2,
  },
  {
    id: 'cue-17',
    time: 56.45,
    endTime: 61.5,
    sceneId: 'finale',
    lyric: "Merry Christmas, please don't call",
    words: [
      { text: 'Merry', start: 56.5, end: 57.02 },
      { text: 'Christmas,', start: 57.02, end: 58.25 },
      { text: 'please', start: 58.85, end: 59.45, accent: true },
      { text: "don't", start: 59.45, end: 60.0, accent: true },
      { text: 'call', start: 60.0, end: 61.42, accent: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Final Call Rd',
    intensity: 3,
  },

  // --- OUTRO (61.50s - 67.00s) ---
  {
    id: 'cue-18',
    time: 61.5,
    endTime: REFF_DURATION,
    sceneId: 'maps',
    lyric: "Merry Christmas, please don't call",
    words: [],
    secondaryText: 'Bleachers · Outro',
    maneuver: 'arrive',
    streetName: 'Silent Line Point',
    intensity: 1,
  },
];
