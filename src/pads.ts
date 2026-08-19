import type { DrumId } from './audio';

export interface Pad {
  id: DrumId;
  label: string;
  key: string;
  color: string;
}

// Ordered pad layout. `key` is the lowercase keyboard trigger.
export const PADS: Pad[] = [
  { id: 'kick', label: 'Kick', key: 'a', color: '#ff5470' },
  { id: 'snare', label: 'Snare', key: 's', color: '#ff9f45' },
  { id: 'hihat', label: 'Hi-Hat', key: 'd', color: '#ffd23f' },
  { id: 'openhat', label: 'Open Hat', key: 'f', color: '#6ee7b7' },
  { id: 'clap', label: 'Clap', key: 'g', color: '#38bdf8' },
  { id: 'tom', label: 'Tom', key: 'h', color: '#818cf8' },
  { id: 'rim', label: 'Rim', key: 'j', color: '#c084fc' },
  { id: 'crash', label: 'Crash', key: 'k', color: '#f472b6' },
];

export const PAD_BY_KEY: Record<string, Pad> = Object.fromEntries(
  PADS.map((pad) => [pad.key, pad]),
);
