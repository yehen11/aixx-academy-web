// Learner (student) session storage for the bearer-token learner APIs.

export const LEARNER_TOKEN_KEY = "aixx_learner_token";

// localStorage is missing during server rendering and can throw (e.g. blocked storage).
function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getLearnerToken(): string | null {
  return storage()?.getItem(LEARNER_TOKEN_KEY) || null;
}

export function setLearnerToken(token: string): void {
  storage()?.setItem(LEARNER_TOKEN_KEY, token);
}

export function clearLearnerToken(): void {
  storage()?.removeItem(LEARNER_TOKEN_KEY);
}