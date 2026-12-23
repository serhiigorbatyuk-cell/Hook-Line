export const MIN_PLANNED_MINUTES = 1;
export const MAX_PLANNED_MINUTES = 1440;
export const DEFAULT_PLANNED_MINUTES = 240;

export const timerPresets = [60, 120, 240, 360, 720];

export type FishingTimerState = {
  running: boolean;
  /** Real timestamp of the current run start, or null when paused. */
  startedAt: number | null;
  /** Elapsed time from finished runs, in milliseconds. */
  accumulatedMs: number;
  plannedMinutes: number;
};

export const defaultTimerState: FishingTimerState = {
  running: false,
  startedAt: null,
  accumulatedMs: 0,
  plannedMinutes: DEFAULT_PLANNED_MINUTES,
};

export function normalizePlannedMinutes(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PLANNED_MINUTES;
  return Math.min(MAX_PLANNED_MINUTES, Math.max(MIN_PLANNED_MINUTES, Math.round(value)));
}

/* The timer keeps its state in memory only (no localStorage), so it survives
   navigation between tools inside the app but resets on a full page reload. */
let memoryState: FishingTimerState = { ...defaultTimerState };

export function loadTimerState(): FishingTimerState {
  return { ...memoryState };
}

export function saveTimerState(state: FishingTimerState): boolean {
  memoryState = { ...state };
  return true;
}

export function elapsedMs(state: FishingTimerState, now = Date.now()): number {
  const active = state.running && state.startedAt !== null ? Math.max(0, now - state.startedAt) : 0;
  return Math.max(0, state.accumulatedMs + active);
}

export function startTimer(state: FishingTimerState, now = Date.now()): FishingTimerState {
  if (state.running) return state;
  return { ...state, running: true, startedAt: now };
}

export function pauseTimer(state: FishingTimerState, now = Date.now()): FishingTimerState {
  if (!state.running) return state;
  const active = state.startedAt !== null ? Math.max(0, now - state.startedAt) : 0;
  return { ...state, running: false, startedAt: null, accumulatedMs: state.accumulatedMs + active };
}

export function resetTimer(state: FishingTimerState): FishingTimerState {
  return { ...state, running: false, startedAt: null, accumulatedMs: 0 };
}

export function setTimerPlannedMinutes(state: FishingTimerState, minutes: number): FishingTimerState {
  return { ...state, plannedMinutes: normalizePlannedMinutes(minutes) };
}

export function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');
}
