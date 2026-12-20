export type ThemeKey = 'classic' | 'aurora' | 'frost';

export type SnowIntensity = 'gentle' | 'magic' | 'blizzard';

export type LightPattern = 'warm' | 'festive' | 'crystal';

export interface GreetingData {
  recipient: string;
  sender: string;
  title: string;
  message: string;
  theme: ThemeKey;
}

export interface ThemeConfig {
  key: ThemeKey;
  label: string;
  skyTop: string;
  skyBottom: string;
  auroraPrimary: string;
  auroraSecondary: string;
  fogColor: string;
  accentHex: string;
  cardCoverBg: string;
  cardAccent: string;
}
