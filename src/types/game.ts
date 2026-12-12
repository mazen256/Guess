export type Language = 'en' | 'ar';

export type MainColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'gray'
  | 'brown'
  | 'black_white';

export type Habitat = 'land' | 'water' | 'sky';

export type LegsCount = '0' | '2' | '4' | '6_plus';

export type BodyCovering = 'fur' | 'scales' | 'feathers' | 'shell' | 'smooth_skin';

export type FeatureTrait = 'horns_antlers' | 'sharp_teeth' | 'wings' | 'tail' | 'claws';

export type PatternTrait = 'solid' | 'striped' | 'spotted';

export type TraitCategory =
  | 'mainColor'
  | 'home'
  | 'legs'
  | 'bodyCovering'
  | 'features'
  | 'pattern';

export type TraitValue =
  | MainColor
  | Habitat
  | LegsCount
  | BodyCovering
  | FeatureTrait
  | PatternTrait;

export interface Animal {
  id: string;
  name: {
    en: string;
    ar: string;
  };
  bgTheme: 'ocean' | 'sky' | 'meadow' | 'savanna' | 'river';
  traits: {
    mainColor: MainColor;
    home: Habitat[];
    legs: LegsCount;
    bodyCovering: BodyCovering;
    features: FeatureTrait[];
    pattern: PatternTrait;
  };
}

export interface TraitOption {
  category: TraitCategory;
  value: TraitValue;
  label: {
    en: string;
    ar: string;
  };
  question: {
    en: string;
    ar: string;
  };
  swatchColor?: string;
}

export interface TraitQuestion {
  category: TraitCategory;
  value: TraitValue;
}

export interface QuestionLogEntry {
  id: string;
  askerId: string;
  askerName: string;
  targetId: string;
  targetName: string;
  question: TraitQuestion;
  answer: boolean;
  timestamp: number;
}

export type GameMode = 'ai' | 'local_ws' | 'local_p2p' | 'pass_play';

export type AppScreen = 'menu' | 'lobby' | 'game';

export type GamePhase =
  | 'select_secret'
  | 'playing'
  | 'pass_shield'
  | 'round_over';

export interface PlayerProfile {
  id: string;
  name: string;
  isBot?: boolean;
  isHost?: boolean;
  secretAnimalId: string | null;
  targetPlayerId: string | null;
  eliminatedAnimalIds: string[];
  wrongGuessIds: string[];
  guessesLeft: number;
  isKnockedOut: boolean;
  score: number;
}

export interface PendingQuestion {
  id: string;
  askerId: string;
  askerName: string;
  targetId: string;
  targetName: string;
  question: TraitQuestion;
  answer?: boolean;
}

export interface RoomSummary {
  code: string;
  hostName: string;
  playerCount: number;
  maxPlayers: number;
  status: 'waiting' | 'playing';
}

export interface GameSettings {
  soundEnabled: boolean;
  autoHighlightHelper: boolean;
  aiDifficulty: 'casual' | 'smart';
  darkMode: boolean;
}

export interface PlayerStats {
  wins: number;
  losses: number;
  streak: number;
  bestStreak: number;
}
