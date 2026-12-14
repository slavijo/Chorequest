export const STORAGE_KEY = 'chore_quest_state_v5';

export function loadRawState() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    return null;
  }
}

export function saveRawState(stateObj) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateObj));
  } catch (err) {
    // Ignore storage errors
  }
}

export function clearRawState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Ignore storage errors
  }
}
