export type ReffSceneId =
  | 'intro'
  | 'tempo'
  | 'cinema'
  | 'ios'
  | 'search'
  | 'calllog'
  | 'ember'
  | 'spline'
  | 'notes'
  | 'spotlight'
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
  italic?: boolean;
}

export interface ReffCue {
  id: string;
  time: number; // chronological seconds (0.0 .. 67.0), locked to acoustic onsets
  endTime: number;
  sceneId: ReffSceneId;
  lyric: string;
  words: WordTiming[];
  secondaryText?: string;
  maneuver: ManeuverType;
  streetName: string;
  intensity: number;
}

export const REFF_DURATION = 67.0;

export const SONG_METADATA = {
  title: "Merry Christmas, Please Don't Call",
  artist: 'Bleachers',
  sectionName: 'Verse I · Pre-Chorus · Chorus I',
  bpm: 110,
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

// 19 chronological cues (0.0s .. 67.0s) locked to measured acoustic vocal onsets & breath valleys
export const REFF_CUES: ReffCue[] = [
  // --- INTRO (0.00s - 3.05s) ---
  {
    id: 'cue-0',
    time: 0.0,
    endTime: 3.05,
    sceneId: 'intro',
    lyric: "Merry Christmas, Please Don't Call",
    words: [],
    secondaryText: 'Bleachers · Verse I',
    maneuver: 'depart',
    streetName: 'Uptight Ave',
    intensity: 0.45,
  },

  // --- VERSE I (3.05s - 30.55s) ---
  {
    id: 'cue-1',
    time: 3.05,
    endTime: 5.05,
    sceneId: 'tempo',
    lyric: 'To the tempo of your uptight',
    words: [
      { text: 'To', start: 3.08, end: 3.25 },
      { text: 'the', start: 3.25, end: 3.38 },
      { text: 'tempo', start: 3.38, end: 3.85 },
      { text: 'of', start: 3.85, end: 4.0 },
      { text: 'your', start: 4.0, end: 4.35 },
      { text: 'uptight', start: 4.35, end: 4.9, italic: true },
    ],
    maneuver: 'depart',
    streetName: 'Uptight Ave',
    intensity: 0.54,
  },
  {
    id: 'cue-2',
    time: 5.05,
    endTime: 8.65,
    sceneId: 'cinema',
    lyric: 'Is the flicker of a streetlight',
    words: [
      { text: 'Is', start: 5.15, end: 5.4 },
      { text: 'the', start: 5.4, end: 5.55 },
      { text: 'flicker', start: 5.55, end: 6.2, italic: true },
      { text: 'of', start: 6.2, end: 6.4 },
      { text: 'a', start: 6.4, end: 6.65 },
      { text: 'streetlight', start: 6.65, end: 7.55, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Streetlight Blvd',
    intensity: 0.6,
  },
  {
    id: 'cue-3',
    time: 8.65,
    endTime: 13.55,
    sceneId: 'search',
    lyric: "You know this moment, don't you?",
    words: [
      { text: 'You', start: 10.45, end: 10.75 },
      { text: 'know', start: 10.75, end: 11.35 },
      { text: 'this', start: 11.35, end: 11.7 },
      { text: 'moment,', start: 11.7, end: 12.35, italic: true },
      { text: "don't", start: 12.35, end: 12.7 },
      { text: 'you?', start: 12.7, end: 13.3 },
    ],
    maneuver: 'straight',
    streetName: 'Streetlight Blvd',
    intensity: 0.65,
  },
  {
    id: 'cue-4',
    time: 13.55,
    endTime: 17.8,
    sceneId: 'ios',
    lyric: 'And time is strangely calm now',
    words: [
      { text: 'And', start: 13.95, end: 14.35 },
      { text: 'time', start: 14.45, end: 14.95 },
      { text: 'is', start: 15.05, end: 15.45 },
      { text: 'strangely', start: 15.65, end: 16.5, italic: true },
      { text: 'calm', start: 16.55, end: 17.15, italic: true },
      { text: 'now', start: 17.15, end: 17.75 },
    ],
    maneuver: 'turn-right',
    streetName: 'Calm Night Rd',
    intensity: 0.68,
  },
  {
    id: 'cue-5',
    time: 17.8,
    endTime: 20.15,
    sceneId: 'ios',
    lyric: "'Cause everybody's gone, it's",
    words: [
      { text: "'Cause", start: 17.85, end: 18.25 },
      { text: "everybody's", start: 18.25, end: 19.25 },
      { text: 'gone,', start: 19.3, end: 19.75, italic: true },
      { text: "it's", start: 19.85, end: 20.12 },
    ],
    maneuver: 'straight',
    streetName: 'Calm Night Rd',
    intensity: 0.72,
  },
  {
    id: 'cue-6',
    time: 20.15,
    endTime: 21.95,
    sceneId: 'spotlight',
    lyric: "It's just you and your anger",
    words: [
      { text: "It's", start: 20.18, end: 20.4 },
      { text: 'just', start: 20.4, end: 20.72 },
      { text: 'you', start: 20.72, end: 20.98 },
      { text: 'and', start: 20.98, end: 21.18 },
      { text: 'your', start: 21.18, end: 21.4 },
      { text: 'anger', start: 21.4, end: 21.88, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Calm Night Rd',
    intensity: 0.76,
  },
  {
    id: 'cue-7',
    time: 21.95,
    endTime: 26.65,
    sceneId: 'notes',
    lyric: "Oh, golden boy, don't act like you were kind",
    words: [
      { text: 'Oh,', start: 22.0, end: 22.4 },
      { text: 'golden', start: 22.4, end: 22.7, italic: true },
      { text: 'boy,', start: 22.7, end: 23.25, italic: true },
      { text: "don't", start: 23.4, end: 24.1 },
      { text: 'act', start: 24.15, end: 24.45 },
      { text: 'like', start: 24.45, end: 24.75 },
      { text: 'you', start: 24.75, end: 25.0 },
      { text: 'were', start: 25.0, end: 25.3 },
      { text: 'kind', start: 25.3, end: 26.35, italic: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Golden Ave',
    intensity: 0.8,
  },
  {
    id: 'cue-8',
    time: 26.65,
    endTime: 30.55,
    sceneId: 'tempo',
    lyric: 'You were mine, but you were awful every time',
    words: [
      { text: 'You', start: 26.85, end: 27.15 },
      { text: 'were', start: 27.15, end: 27.65 },
      { text: 'mine,', start: 27.65, end: 28.4, italic: true },
      { text: 'but', start: 28.55, end: 28.75 },
      { text: 'you', start: 28.75, end: 28.95 },
      { text: 'were', start: 28.95, end: 29.2 },
      { text: 'awful', start: 29.2, end: 29.8, italic: true },
      { text: 'every', start: 29.8, end: 30.05 },
      { text: 'time', start: 30.05, end: 30.48, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Golden Ave',
    intensity: 0.84,
  },

  // --- PRE-CHORUS (30.55s - 45.75s) ---
  {
    id: 'cue-9',
    time: 30.55,
    endTime: 33.65,
    sceneId: 'calllog',
    lyric: "So don't tell them what you told me",
    words: [
      { text: 'So', start: 30.8, end: 31.15 },
      { text: "don't", start: 31.15, end: 31.55 },
      { text: 'tell', start: 31.55, end: 32.05 },
      { text: 'them', start: 32.05, end: 32.45 },
      { text: 'what', start: 32.45, end: 32.75 },
      { text: 'you', start: 32.75, end: 33.0 },
      { text: 'told', start: 33.0, end: 33.35, italic: true },
      { text: 'me', start: 33.35, end: 33.62, italic: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Hollow Line Rd',
    intensity: 0.86,
  },
  {
    id: 'cue-10',
    time: 33.65,
    endTime: 35.8,
    sceneId: 'calllog',
    lyric: "Don't hold me like you know me",
    words: [
      { text: "Don't", start: 33.7, end: 34.0 },
      { text: 'hold', start: 34.0, end: 34.25, italic: true },
      { text: 'me', start: 34.25, end: 34.5 },
      { text: 'like', start: 34.5, end: 34.75 },
      { text: 'you', start: 34.75, end: 34.95 },
      { text: 'know', start: 34.95, end: 35.25, italic: true },
      { text: 'me', start: 35.25, end: 35.7 },
    ],
    maneuver: 'straight',
    streetName: 'Hollow Line Rd',
    intensity: 0.88,
  },
  {
    id: 'cue-11',
    time: 35.8,
    endTime: 39.65,
    sceneId: 'ember',
    lyric: 'I would rather burn forever',
    words: [
      { text: 'I', start: 35.9, end: 36.2 },
      { text: 'would', start: 36.2, end: 36.6 },
      { text: 'rather', start: 36.6, end: 37.4 },
      { text: 'burn', start: 37.75, end: 38.15, italic: true },
      { text: 'forever', start: 38.15, end: 39.45, italic: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Cinder Crossing',
    intensity: 0.91,
  },
  {
    id: 'cue-12',
    time: 39.65,
    endTime: 45.75,
    sceneId: 'ember',
    lyric: 'But you should know that I died slow',
    words: [
      { text: 'But', start: 40.05, end: 40.35 },
      { text: 'you', start: 40.35, end: 40.6 },
      { text: 'should', start: 40.6, end: 40.85 },
      { text: 'know', start: 40.85, end: 41.55, italic: true },
      { text: 'that', start: 41.8, end: 42.5 },
      { text: 'I', start: 42.75, end: 43.5 },
      { text: 'died', start: 43.95, end: 44.55, italic: true },
      { text: 'slow', start: 44.55, end: 45.65, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Cinder Crossing',
    intensity: 0.93,
  },

  // --- CHORUS I (45.75s - 63.65s) ---
  {
    id: 'cue-13',
    time: 45.75,
    endTime: 50.1,
    sceneId: 'ios',
    lyric: 'Running through the halls of your haunted home',
    words: [
      { text: 'Running', start: 45.8, end: 46.2 },
      { text: 'through', start: 46.2, end: 46.45 },
      { text: 'the', start: 46.45, end: 46.65 },
      { text: 'halls', start: 46.65, end: 47.6 },
      { text: 'of', start: 47.95, end: 48.25 },
      { text: 'your', start: 48.25, end: 48.6 },
      { text: 'haunted', start: 48.6, end: 49.15, italic: true },
      { text: 'home', start: 49.15, end: 50.0, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Haunted Home Rd',
    intensity: 0.96,
  },
  {
    id: 'cue-14',
    time: 50.1,
    endTime: 54.1,
    sceneId: 'spline',
    lyric: 'And the toughest part is that we both know',
    words: [
      { text: 'And', start: 50.15, end: 50.45 },
      { text: 'the', start: 50.45, end: 50.75 },
      { text: 'toughest', start: 50.75, end: 51.3, italic: true },
      { text: 'part', start: 51.3, end: 51.95, italic: true },
      { text: 'is', start: 52.0, end: 52.2 },
      { text: 'that', start: 52.2, end: 52.45 },
      { text: 'we', start: 52.45, end: 52.85 },
      { text: 'both', start: 52.85, end: 53.35, italic: true },
      { text: 'know', start: 53.35, end: 53.95, italic: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Memory Overpass',
    intensity: 0.98,
  },
  {
    id: 'cue-15',
    time: 54.1,
    endTime: 57.05,
    sceneId: 'notes',
    lyric: 'What happened to you',
    words: [
      { text: 'What', start: 54.2, end: 54.45 },
      { text: 'happened', start: 54.45, end: 55.25 },
      { text: 'to', start: 55.25, end: 55.7 },
      { text: 'you', start: 55.7, end: 56.4, italic: true },
    ],
    maneuver: 'turn-left',
    streetName: 'Baggage Blvd',
    intensity: 0.92,
  },
  {
    id: 'cue-16',
    time: 57.05,
    endTime: 58.9,
    sceneId: 'notes',
    lyric: "Why you're out on your own",
    words: [
      { text: 'Why', start: 57.1, end: 57.35 },
      { text: "you're", start: 57.35, end: 57.75 },
      { text: 'out', start: 57.75, end: 58.1 },
      { text: 'on', start: 58.1, end: 58.3 },
      { text: 'your', start: 58.3, end: 58.5 },
      { text: 'own', start: 58.5, end: 58.85, italic: true },
    ],
    maneuver: 'straight',
    streetName: 'Winter Riverway',
    intensity: 0.94,
  },
  {
    id: 'cue-17',
    time: 58.9,
    endTime: 63.65,
    sceneId: 'spotlight',
    lyric: "Merry Christmas, please don't call",
    words: [
      { text: 'Merry', start: 59.0, end: 59.45 },
      { text: 'Christmas,', start: 59.45, end: 60.55 },
      { text: 'please', start: 60.65, end: 61.3, italic: true },
      { text: "don't", start: 61.3, end: 61.8, italic: true },
      { text: 'call', start: 61.8, end: 63.45, italic: true },
    ],
    maneuver: 'turn-right',
    streetName: 'Final Call Rd',
    intensity: 0.98,
  },

  // --- OUTRO FINALE (63.65s - 67.00s) ---
  {
    id: 'cue-18',
    time: 63.65,
    endTime: REFF_DURATION,
    sceneId: 'maps',
    lyric: "Merry Christmas, please don't call",
    words: [],
    secondaryText: 'Saxophone Outro · Bleachers',
    maneuver: 'arrive',
    streetName: 'Silent Line Point',
    intensity: 1.0,
  },
];
