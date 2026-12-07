import { createInitialSeedState } from '../data/seedData';
import { RecruitingState } from '../types/recruiting';

const STORAGE_KEY = 'sf_recruiting_prototype_v1';

export function loadRecruitingState(): RecruitingState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedState();
      saveRecruitingState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<RecruitingState>;
    if (
      !Array.isArray(parsed.requisitions) ||
      !Array.isArray(parsed.candidates) ||
      !Array.isArray(parsed.interviews) ||
      !Array.isArray(parsed.offers)
    ) {
      const seed = createInitialSeedState();
      saveRecruitingState(seed);
      return seed;
    }
    return {
      requisitions: parsed.requisitions,
      candidates: parsed.candidates,
      interviews: parsed.interviews,
      offers: parsed.offers,
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch {
    return createInitialSeedState();
  }
}

export function saveRecruitingState(state: RecruitingState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetRecruitingState(): RecruitingState {
  const seed = createInitialSeedState();
  saveRecruitingState(seed);
  return seed;
}

export function formatCurrencyUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTimestampNow(): string {
  const now = new Date();
  const date = getTodayISO();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${date} ${hh}:${mm}`;
}
